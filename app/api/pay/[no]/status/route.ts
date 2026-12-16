import { findOrder } from '@/lib/orders';
import { fail, json } from '@/lib/http';
import { normalizeOrderNo } from '@/lib/util';

export const dynamic = 'force-dynamic';

/** 支付页轮询：只回状态，不暴露明细 */
export async function GET(_req: Request, { params }: { params: Promise<{ no: string }> }) {
  const { no } = await params;
  const orderNo = normalizeOrderNo(decodeURIComponent(no));
  const order = await findOrder(orderNo);
  if (!order) return fail('找不到这条搜索记录', 404);
  return json({ status: order.status, paidAt: order.payment?.paidAt || null }, {
    headers: { 'cache-control': 'no-store' },
  });
}
