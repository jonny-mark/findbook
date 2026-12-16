import { isAdminRequest } from '@/lib/adminAuth';
import { fail, json, readBody } from '@/lib/http';
import { normalizeOrderNo } from '@/lib/util';
import {
  addAfterSalesMessage,
  findOrder,
  markOrderPaid,
  OrderError,
  resolveHunt,
  settleAfterSales,
} from '@/lib/orders';

export const dynamic = 'force-dynamic';

/**
 * 后台对单笔搜索的操作：
 *   resolve        立刻结算（把还没到点的搜索提前结束，便于调试与演示）
 *   mark-paid      人工确认收款（收款码场景）
 *   reply          以猎户身份回复售后
 *   refund         售后成立：斥责动物并归还赏金
 *   reject         驳回售后
 */
export async function POST(req: Request, { params }: { params: Promise<{ no: string }> }) {
  if (!isAdminRequest(req)) return fail('未登录', 401);

  const { no } = await params;
  const orderNo = normalizeOrderNo(decodeURIComponent(no));
  const body = await readBody(req);
  const action = String(body.action || '');

  try {
    switch (action) {
      case 'resolve': {
        const order = await findOrder(orderNo);
        if (!order) throw new OrderError('找不到这条搜索记录', 404);
        const forced = {
          ...order,
          hunt: order.hunt ? { ...order.hunt, endsAt: new Date(Date.now() - 1000).toISOString() } : order.hunt,
        };
        const updated = await resolveHunt(forced);
        return json({ ok: true, order: updated });
      }
      case 'mark-paid': {
        const order = await findOrder(orderNo);
        if (!order) throw new OrderError('找不到这条搜索记录', 404);
        const updated = await markOrderPaid(orderNo, { provider: 'manual', amount: order.amount });
        return json({ ok: true, order: updated });
      }
      case 'reply': {
        const updated = await addAfterSalesMessage(orderNo, {
          role: 'hunter',
          text: String(body.text || ''),
        });
        return json({ ok: true, order: updated });
      }
      case 'refund':
        return json({ ok: true, order: await settleAfterSales(orderNo, 'refund', String(body.note || '')) });
      case 'reject':
        return json({ ok: true, order: await settleAfterSales(orderNo, 'reject', String(body.note || '')) });
      default:
        return fail('未知操作', 400);
    }
  } catch (error) {
    if (error instanceof OrderError) return fail(error.message, error.status);
    console.error('[admin] 操作失败', error);
    return fail('操作失败', 500);
  }
}
