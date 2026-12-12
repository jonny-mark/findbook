import { findOrder, markOrderPaid } from '@/lib/orders';
import { fail, json } from '@/lib/http';
import { normalizeOrderNo } from '@/lib/util';
import { payConfig } from '@/lib/pay/config';

export const dynamic = 'force-dynamic';

/**
 * 演示沙箱的「假装付好了」。
 * 只有显式开启演示模式（未配置任何真实商户号，或 PAYMENT_DEMO=true）时可用，
 * 一旦配了支付宝/微信密钥，这个接口自动失效。
 */
export async function POST(_req: Request, { params }: { params: { no: string } }) {
  if (!payConfig().demo) {
    return fail('演示支付未开启', 403);
  }
  const orderNo = normalizeOrderNo(decodeURIComponent(params.no));
  const order = await findOrder(orderNo);
  if (!order) return fail('找不到这笔委托', 404);

  const updated = await markOrderPaid(orderNo, {
    provider: 'demo',
    tradeNo: `DEMO-${Date.now().toString(36).toUpperCase()}`,
    amount: order.amount,
  });

  return json({ status: updated?.status || 'paid', demo: true });
}
