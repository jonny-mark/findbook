import { quoteFor } from './pricing';
import { getStore } from './store';
import { providerLabel, STATUS_LABEL } from './status';
import type { BookRequestItem, ContactInfo, Order, PayProvider } from './types';
import { newOrderNo, nowISO } from './util';

export class OrderError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = 'OrderError';
    this.status = status;
  }
}

const MAX_ITEMS = 20;
const MAX_TEXT = 300;
const MAX_MESSAGE = 1000;

function clean(value: unknown, max = MAX_TEXT): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, max);
}

export interface CreateOrderInput {
  items?: unknown;
  contact?: unknown;
  message?: unknown;
}

export interface CreateOrderResult {
  order: Order;
}

export function normalizeItems(input: unknown): BookRequestItem[] {
  if (!Array.isArray(input)) throw new OrderError('书籍信息格式不正确');
  const items = input
    .slice(0, MAX_ITEMS)
    .map((raw) => {
      const r = (raw || {}) as Record<string, unknown>;
      return {
        title: clean(r.title, 120),
        isbn: clean(r.isbn, 60),
        author: clean(r.author, 80),
        hint: clean(r.hint, MAX_TEXT),
      } satisfies BookRequestItem;
    })
    .filter((item) => Boolean(item.title || item.isbn || item.author || item.hint));

  if (!items.length) {
    throw new OrderError('请至少填写一本书的书名、书号或任何线索');
  }
  if (items.length > MAX_ITEMS) {
    throw new OrderError(`单个订单最多 ${MAX_ITEMS} 本，超出的部分请分次委托`);
  }
  return items;
}

export function normalizeContact(input: unknown): ContactInfo {
  const r = (input || {}) as Record<string, unknown>;
  const contact: ContactInfo = {
    email: clean(r.email, 120),
    wechat: clean(r.wechat, 60),
    phone: clean(r.phone, 30),
  };
  if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
    throw new OrderError('邮箱格式看起来不太对');
  }
  if (contact.phone && !/^[0-9+\-\s()]{5,30}$/.test(contact.phone)) {
    throw new OrderError('手机号格式看起来不太对');
  }
  if (!contact.email && !contact.wechat && !contact.phone) {
    throw new OrderError('请留一个能找到你的联系方式（邮箱 / 微信 / 手机，任选其一）');
  }
  return contact;
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const items = normalizeItems(input.items);
  const contact = normalizeContact(input.contact);
  const message = clean(input.message, MAX_MESSAGE);
  const quote = quoteFor(items.length);
  const at = nowISO();

  const order: Order = {
    orderNo: newOrderNo(),
    createdAt: at,
    updatedAt: at,
    items,
    contact,
    message: message || undefined,
    quote,
    amount: quote.total,
    status: 'pending_payment',
    timeline: [{ at, type: 'created', note: `提交了 ${items.length} 本寻书委托` }],
  };

  const store = getStore();
  await store.put(order);
  return order;
}

export async function findOrder(orderNo: string): Promise<Order | null> {
  return getStore().get(orderNo);
}

/**
 * 标记已支付。幂等：重复的 webhook 通知不会重复入账；
 * 金额与订单不符时拒绝（防止改价/错单）。
 */
export async function markOrderPaid(
  orderNo: string,
  payload: { provider: PayProvider; tradeNo?: string; amount?: number },
): Promise<Order | null> {
  const store = getStore();
  let rejected: string | null = null;
  const updated = await store.update(orderNo, (order) => {
    if (order.status !== 'pending_payment') return; // 已处理过，保持幂等
    if (typeof payload.amount === 'number' && payload.amount !== order.amount) {
      rejected = `金额不匹配：订单 ${order.amount} 分，回调 ${payload.amount} 分`;
      return;
    }
    const at = nowISO();
    order.status = 'paid';
    order.payment = {
      provider: payload.provider,
      outTradeNo: order.orderNo,
      tradeNo: payload.tradeNo,
      paidAt: at,
      amount: order.amount,
    };
    order.timeline.push({ at, type: 'paid', note: `通过${providerLabel(payload.provider)}支付成功` });
  });
  if (rejected) throw new OrderError(rejected, 400);
  return updated;
}

export async function requestRefund(orderNo: string, reason: string): Promise<Order> {
  const why = clean(reason, 500);
  if (!why || why.length < 2) throw new OrderError('请简单说明一下退款原因，方便我核对');

  let failure: string | null = null;
  const updated = await getStore().update(orderNo, (order) => {
    if (order.status === 'refund_pending') {
      failure = '这笔订单已经在待处理队列里了，不用重复提交';
      return;
    }
    if (order.status !== 'paid' && order.status !== 'delivered') {
      failure = `当前状态（${STATUS_LABEL[order.status]}）不能申请退款`;
      return;
    }
    const at = nowISO();
    order.status = 'refund_pending';
    order.refund = { requestedAt: at, reason: why, status: 'pending' };
    order.timeline.push({ at, type: 'refund_requested', note: '读者申请退款，等待处理' });
  });

  if (!updated) throw new OrderError('找不到这笔订单', 404);
  if (failure) throw new OrderError(failure, 409);
  return updated;
}

export type AdminAction =
  | 'mark-paid'
  | 'mark-delivered'
  | 'refund-approve'
  | 'refund-reject'
  | 'cancel';

export async function adminAct(
  orderNo: string,
  action: AdminAction,
  note?: string,
): Promise<Order> {
  let failure: string | null = null;
  const updated = await getStore().update(orderNo, (order) => {
    const at = nowISO();
    const memo = clean(note, 500);
    switch (action) {
      case 'mark-paid': {
        if (order.status !== 'pending_payment') {
          failure = '只有待支付的订单可以标记为已支付';
          return;
        }
        order.status = 'paid';
        order.payment = {
          provider: 'manual',
          outTradeNo: order.orderNo,
          tradeNo: `MANUAL-${Date.now()}`,
          paidAt: at,
          amount: order.amount,
        };
        order.timeline.push({ at, type: 'paid', note: memo || '站长人工确认收款' });
        return;
      }
      case 'mark-delivered': {
        if (order.status !== 'paid') {
          failure = '只有已支付的订单可以标记为已交付';
          return;
        }
        order.status = 'delivered';
        order.deliveryNote = memo || undefined;
        order.timeline.push({ at, type: 'delivered', note: memo || '已经把书交给你了' });
        return;
      }
      case 'refund-approve': {
        if (order.status !== 'refund_pending') {
          failure = '只有待处理的退款申请可以通过';
          return;
        }
        order.status = 'refunded';
        if (order.refund) {
          order.refund.status = 'approved';
          order.refund.handledAt = at;
          order.refund.note = memo || undefined;
        }
        order.timeline.push({ at, type: 'refunded', note: memo || '退款已处理' });
        return;
      }
      case 'refund-reject': {
        if (order.status !== 'refund_pending') {
          failure = '只有待处理的退款申请可以驳回';
          return;
        }
        order.status = 'refund_rejected';
        if (order.refund) {
          order.refund.status = 'rejected';
          order.refund.handledAt = at;
          order.refund.note = memo || undefined;
        }
        order.timeline.push({ at, type: 'refund_rejected', note: memo || '退款申请未通过' });
        return;
      }
      case 'cancel': {
        if (order.status !== 'pending_payment') {
          failure = '只有待支付的订单可以取消';
          return;
        }
        order.status = 'cancelled';
        order.timeline.push({ at, type: 'cancelled', note: memo || '订单已取消' });
        return;
      }
      default:
        failure = '未知操作';
    }
  });

  if (!updated) throw new OrderError('找不到这笔订单', 404);
  if (failure) throw new OrderError(failure, 409);
  return updated;
}
