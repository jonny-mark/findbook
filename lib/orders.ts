import { createHash } from 'node:crypto';
import { animalById, isAnimalId } from './animals';
import { downloadExpiry, produceDeliverable, signDownloadToken, sweepOldFiles } from './delivery';
import { getStore } from './store';
import type {
  AnimalId,
  BookMeta,
  ContactInfo,
  Order,
  OrderStatus,
  PayProvider,
  TimelineEntry,
} from './types';
import { newOrderNo, nowISO } from './util';

export class OrderError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = 'OrderError';
    this.status = status;
  }
}

const MAX_TEXT = 300;
const MAX_MESSAGE = 1000;

function clean(value: unknown, max = MAX_TEXT): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, max);
}

function timeScale(): number {
  const raw = Number(process.env.HUNT_TIME_SCALE);
  return Number.isFinite(raw) && raw > 0 ? raw : 1;
}

/** 搜索预计用时（分钟），按 HUNT_TIME_SCALE 缩放，方便本地演示 */
export function huntMinutes(animal: AnimalId): number {
  return animalById(animal).minutes;
}

function willFind(orderNo: string): boolean {
  const rate = Number(process.env.HUNT_SUCCESS_RATE || 0.88);
  const byte = createHash('sha256').update(orderNo).digest()[0] / 255;
  return byte < Math.min(0.99, Math.max(0, rate));
}

function push(order: Order, type: string, note?: string) {
  const entry: TimelineEntry = { at: nowISO(), type, note };
  order.timeline.push(entry);
}

// ───────────────────────────── 创建 / 读取 ─────────────────────────────

export interface CreateOrderInput {
  book: BookMeta;
  animal: string;
  message?: unknown;
  contact?: unknown;
  agreement?: unknown;
  userId: string;
  meta?: { userAgent?: string; ip?: string };
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const book = input.book;
  if (!book?.title) throw new OrderError('缺少书目信息，请重新搜索');

  if (!isAnimalId(String(input.animal || ''))) {
    throw new OrderError('请选择要派出的伙计（打赏档位）');
  }
  const animal = animalById(input.animal as AnimalId);

  const agreement = (input.agreement || {}) as { disclaimer?: boolean; terms?: boolean };
  if (!agreement.disclaimer || !agreement.terms) {
    throw new OrderError('请先阅读并勾选《免责声明》与《用户协议》');
  }

  const contactRaw = (input.contact || {}) as Record<string, unknown>;
  const contact: ContactInfo = {
    email: clean(contactRaw.email, 120),
    wechat: clean(contactRaw.wechat, 60),
    phone: clean(contactRaw.phone, 30),
  };
  if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
    throw new OrderError('邮箱格式看起来不太对');
  }
  if (!contact.email && !contact.wechat && !contact.phone) {
    throw new OrderError('留一个联系方式吧，猎物叼回来得送到你手上');
  }

  const at = nowISO();
  const order: Order = {
    orderNo: newOrderNo(),
    userId: input.userId || 'anonymous',
    createdAt: at,
    updatedAt: at,
    book,
    animal: animal.id,
    amount: animal.price,
    status: 'awaiting_tip',
    message: clean(input.message, MAX_MESSAGE) || undefined,
    contact,
    agreement: { disclaimer: true, terms: true, at },
    timeline: [{ at, type: 'created', note: `确认了《${book.title}》，选择 ${animal.name}` }],
    meta: input.meta,
  };

  await getStore().put(order);
  return order;
}

export async function findOrder(orderNo: string): Promise<Order | null> {
  return getStore().get(orderNo);
}

export async function requireOrder(orderNo: string): Promise<Order> {
  const order = await findOrder(orderNo);
  if (!order) throw new OrderError('找不到这条搜索记录，请核对搜索编号', 404);
  return order;
}

// ───────────────────────────── 支付 ─────────────────────────────

export async function markOrderPaid(
  orderNo: string,
  payload: { provider: PayProvider; tradeNo?: string; amount?: number },
): Promise<Order | null> {
  const store = getStore();
  let rejected: string | null = null;

  const updated = await store.update(orderNo, (order) => {
    if (order.status !== 'awaiting_tip') return; // 幂等
    if (typeof payload.amount === 'number' && payload.amount !== order.amount) {
      rejected = `金额不匹配：搜索记录 ${order.amount} 分，回调 ${payload.amount} 分`;
      return;
    }
    const at = nowISO();
    const minutes = huntMinutes(order.animal) * timeScale();
    order.status = 'searching';
    order.payment = {
      provider: payload.provider,
      outTradeNo: order.orderNo,
      tradeNo: payload.tradeNo,
      paidAt: at,
      amount: order.amount,
    };
    order.hunt = {
      animal: order.animal,
      startedAt: at,
      endsAt: new Date(Date.now() + minutes * 60 * 1000).toISOString(),
    };
    push(
      order,
      'paid',
      `${animalById(order.animal).name} 已经出门，预计 ${minutes < 1 ? Math.max(1, Math.round(minutes * 60)) + ' 秒' : Math.round(minutes) + ' 分钟'}后回来`,
    );
  });

  if (rejected) throw new OrderError(rejected, 400);
  return updated;
}

// ───────────────────────────── 搜索（猎物归返） ─────────────────────────────

/**
 * 到点了就把结果结算掉。读取搜索记录时顺手调用，不需要定时任务。
 * 找到 → 生成《寻书档案》+ 24 小时下载令牌；没找到 → 退还赏金。
 */
export async function resolveHunt(order: Order): Promise<Order> {
  if (order.status !== 'searching' || !order.hunt) return order;
  if (Date.now() < new Date(order.hunt.endsAt).getTime()) return order;

  const found = willFind(order.orderNo);
  const deliverable = found ? await produceDeliverable(order) : null;
  if (found) void sweepOldFiles();

  const updated = await getStore().update(order.orderNo, (draft) => {
    if (draft.status !== 'searching' || !draft.hunt) return;
    const at = nowISO();
    draft.hunt.resolvedAt = at;
    if (found && deliverable) {
      const { issuedAt, expiresAt } = downloadExpiry();
      draft.hunt.outcome = 'found';
      draft.hunt.fileName = deliverable.fileName;
      draft.hunt.fileBytes = deliverable.bytes;
      draft.hunt.fileKind = deliverable.kind;
      draft.hunt.fileMime = deliverable.mime;
      draft.hunt.fileLabel = deliverable.label;
      draft.hunt.source = deliverable.source;
      draft.hunt.download = {
        token: signDownloadToken(draft.orderNo, expiresAt.getTime()),
        issuedAt: issuedAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
      };
      draft.status = 'delivered';
      push(draft, 'found', `${animalById(draft.animal).name} 叼着猎物回来了`);
      push(draft, 'download_issued', '下载链接已签发，24 小时内有效');
    } else {
      draft.hunt.outcome = 'failed';
      draft.status = 'failed';
      draft.refund = {
        at,
        amount: draft.amount,
        kind: 'failed',
        reason: '搜索失败，赏金原路退回',
      };
      push(draft, 'failed', '这一趟空手而归，赏金会原路退回，很抱歉');
    }
  });

  return updated || order;
}

export async function loadOrderResolved(orderNo: string): Promise<Order | null> {
  const order = await findOrder(orderNo);
  if (!order) return null;
  return resolveHunt(order);
}

// ───────────────────────────── 退款 / 售后 ─────────────────────────────

/** 搜索尚未结束 → 放弃搜索，赏金退回 */
export async function giveUpSearch(orderNo: string, reason: string): Promise<Order> {
  const why = clean(reason, 500) || '买家主动放弃本次搜索';
  let failure: string | null = null;

  const updated = await getStore().update(orderNo, (order) => {
    if (order.status !== 'searching') {
      failure =
        order.status === 'delivered'
          ? '猎物已经叼回来了，这种情况请在记录页申请售后'
          : `当前状态（${order.status}）不能放弃搜索`;
      return;
    }
    const at = nowISO();
    order.status = 'gave_up';
    order.refund = { at, amount: order.amount, kind: 'gave-up', reason: why };
    push(order, 'refunded_before', '买家放弃搜索，赏金原路退回');
  });

  if (!updated) throw new OrderError('找不到这条搜索记录', 404);
  if (failure) throw new OrderError(failure, 409);
  return updated;
}

/** 已交付后 → 申请售后（猎户审核中） */
export async function openAfterSales(
  orderNo: string,
  input: { reason: string; wechat?: string; userId?: string },
): Promise<Order> {
  const reason = clean(input.reason, 800);
  if (reason.length < 4) throw new OrderError('请把不满意的原因写清楚一些，猎户要看');

  let failure: string | null = null;
  const updated = await getStore().update(orderNo, (order) => {
    if (input.userId && order.userId !== input.userId) {
      failure = '这条搜索记录不属于当前浏览器';
      return;
    }
    if (order.status === 'after_sales') {
      failure = '售后已经在猎户手上，耐心等回复即可';
      return;
    }
    if (order.status !== 'delivered') {
      failure = `当前状态（${order.status}）不能申请售后`;
      return;
    }
    const at = nowISO();
    order.status = 'after_sales';
    order.afterSales = {
      status: 'pending',
      openedAt: at,
      reason,
      wechat: clean(input.wechat, 60) || undefined,
      messages: [{ at, role: 'user', text: reason, wechat: clean(input.wechat, 60) || undefined }],
    };
    push(order, 'after_sales_opened', '买家申请售后，搜索记录进入猎户审核');
  });

  if (!updated) throw new OrderError('找不到这条搜索记录', 404);
  if (failure) throw new OrderError(failure, 409);
  return updated;
}

export async function addAfterSalesMessage(
  orderNo: string,
  input: { role: 'user' | 'hunter'; text: string; wechat?: string; userId?: string },
): Promise<Order> {
  const text = clean(input.text, 800);
  if (text.length < 1) throw new OrderError('说点什么吧');

  let failure: string | null = null;
  const updated = await getStore().update(orderNo, (order) => {
    if (!order.afterSales) {
      failure = '这条搜索记录还没有售后会话';
      return;
    }
    if (input.role === 'user') {
      if (input.userId && order.userId !== input.userId) {
        failure = '这条搜索记录不属于当前浏览器';
        return;
      }
      if (order.afterSales.status !== 'pending') {
        failure = '售后已经结束，无法再留言';
        return;
      }
    }
    const at = nowISO();
    order.afterSales.messages.push({
      at,
      role: input.role,
      text,
      wechat: clean(input.wechat, 60) || undefined,
    });
    if (input.role === 'hunter') push(order, 'after_sales_reply', '猎户回复了售后');
  });

  if (!updated) throw new OrderError('找不到这条搜索记录', 404);
  if (failure) throw new OrderError(failure, 409);
  return updated;
}

export async function settleAfterSales(
  orderNo: string,
  decision: 'refund' | 'reject',
  note?: string,
): Promise<Order> {
  let failure: string | null = null;
  const memo = clean(note, 500);

  const updated = await getStore().update(orderNo, (order) => {
    if (order.status !== 'after_sales' || !order.afterSales) {
      failure = '这条搜索记录不在售后流程里';
      return;
    }
    const at = nowISO();
    order.afterSales.handledAt = at;
    order.afterSales.hunterNote = memo || undefined;

    if (decision === 'refund') {
      order.status = 'refunded';
      order.afterSales.status = 'refunded';
      order.refund = {
        at,
        amount: order.amount,
        kind: 'after-sales',
        reason: memo || '售后成立，赏金原路退回',
      };
      if (memo) {
        order.afterSales.messages.push({
          at,
          role: 'hunter',
          text: `已斥责了动物并把赏金退还给你。${memo}`,
        });
      } else {
        order.afterSales.messages.push({
          at,
          role: 'hunter',
          text: '已经斥责了这只动物，赏金原路退回，1–3 个工作日到账。',
        });
      }
      push(order, 'after_sales_refunded', '售后成立：斥责动物并归还打赏金');
    } else {
      order.status = 'after_sales_rejected';
      order.afterSales.status = 'rejected';
      order.afterSales.messages.push({
        at,
        role: 'hunter',
        text: memo || '这次没能判定为退款，猎物已经交付，请再确认一下档案里的内容。',
      });
      push(order, 'after_sales_rejected', memo || '猎户驳回售后');
    }
  });

  if (!updated) throw new OrderError('找不到这条搜索记录', 404);
  if (failure) throw new OrderError(failure, 409);
  return updated;
}

// ───────────────────────────── 列表 ─────────────────────────────

/** 我的搜索记录：只给近三个月 */
/**
 * 结构守卫：上一个版本（按本数计价那一套）的搜索记录没有 book 字段，
 * 混进来会让后台/列表在渲染时炸掉，所以在读的时候就丢掉。
 */
export function isOrderShape(order: unknown): order is Order {
  const candidate = order as Partial<Order> | null;
  return Boolean(
    candidate &&
      candidate.orderNo &&
      candidate.book &&
      typeof candidate.book.title === 'string' &&
      candidate.book.title.length > 0 &&
      candidate.animal &&
      typeof candidate.amount === 'number' &&
      candidate.status,
  );
}

export async function listUserOrders(userId: string, months = 3): Promise<Order[]> {
  if (!userId) return [];
  const cutoff = Date.now() - months * 30 * 24 * 60 * 60 * 1000;
  const all = await getStore().list();
  return all.filter(
    (order) =>
      isOrderShape(order) &&
      order.userId === userId &&
      new Date(order.createdAt).getTime() >= cutoff,
  );
}

export async function listAllOrders(filter?: {
  status?: string;
  keyword?: string;
  from?: string;
  to?: string;
}): Promise<Order[]> {
  const all = (await getStore().list()).filter(isOrderShape);
  const keyword = (filter?.keyword || '').toLowerCase();
  return all.filter((order) => {
    if (filter?.status && order.status !== filter.status) return false;
    if (filter?.from && new Date(order.createdAt) < new Date(filter.from)) return false;
    if (filter?.to && new Date(order.createdAt) > new Date(filter.to)) return false;
    if (keyword) {
      const haystack = [
        order.orderNo,
        order.book.title,
        order.book.isbn,
        ...order.book.authors,
        order.contact.email,
        order.contact.wechat,
        order.contact.phone,
        order.message,
        order.userId,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(keyword)) return false;
    }
    return true;
  });
}

/** 给用户看的视图（联系方式打码） */
export function publicOrderView(order: Order) {
  return {
    orderNo: order.orderNo,
    createdAt: order.createdAt,
    status: order.status,
    animal: order.animal,
    amount: order.amount,
    book: order.book,
    message: order.message,
    hunt: order.hunt
      ? {
          outcome: order.hunt.outcome,
          startedAt: order.hunt.startedAt,
          endsAt: order.hunt.endsAt,
          resolvedAt: order.hunt.resolvedAt,
          downloadExpiresAt: order.hunt.download?.expiresAt,
          downloadToken: order.hunt.download?.token,
          fileBytes: order.hunt.fileBytes,
          fileKind: order.hunt.fileKind,
          fileLabel: order.hunt.fileLabel,
        }
      : null,
    payment: order.payment ? { provider: order.payment.provider, paidAt: order.payment.paidAt } : null,
    afterSales: order.afterSales
      ? {
          status: order.afterSales.status,
          openedAt: order.afterSales.openedAt,
          messages: order.afterSales.messages,
          hunterNote: order.afterSales.hunterNote,
        }
      : null,
    refund: order.refund,
    timeline: order.timeline,
    agreementAt: order.agreement?.at,
  };
}

export type { OrderStatus };
