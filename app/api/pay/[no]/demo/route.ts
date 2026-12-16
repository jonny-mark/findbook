import { findOrder, markOrderPaid } from '@/lib/orders';
import { fail, json } from '@/lib/http';
import { normalizeOrderNo } from '@/lib/util';
import { payAvailability } from '@/lib/pay/config';

export const dynamic = 'force-dynamic';

/** 演示沙箱：只有开了演示模式才可用，配了真实商户号就自动失效 */
export async function POST(_req: Request, { params }: { params: Promise<{ no: string }> }) {
  const availability = await payAvailability();
  if (!availability.demo) return fail('演示支付未开启', 403);

  const { no } = await params;
  const orderNo = normalizeOrderNo(decodeURIComponent(no));
  const order = await findOrder(orderNo);
  if (!order) return fail('找不到这条搜索记录', 404);

  const updated = await markOrderPaid(orderNo, {
    provider: 'demo',
    tradeNo: `DEMO-${Date.now().toString(36).toUpperCase()}`,
    amount: order.amount,
  });

  return json({ status: updated?.status || 'searching', demo: true });
}
