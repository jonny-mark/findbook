import { findOrder, markOrderPaid } from '@/lib/orders';
import { fail, json } from '@/lib/http';
import { normalizeOrderNo } from '@/lib/util';
import { alipayConfig, wechatConfig } from '@/lib/pay/config';
import { queryTrade } from '@/lib/pay/alipay';
import { queryOrder } from '@/lib/pay/wechat';

export const dynamic = 'force-dynamic';

/**
 * 从支付渠道「回来」之后的主动核对。
 * 异步通知可能比用户跳转慢几秒，也可能因为内网/防火墙没打进来；
 * 这里主动查一次，查到已支付就落库，用户不必盯着「待支付」发愣。
 */
export async function POST(_req: Request, { params }: { params: { no: string } }) {
  const orderNo = normalizeOrderNo(decodeURIComponent(params.no));
  const order = await findOrder(orderNo);
  if (!order) return fail('找不到这笔委托', 404);
  if (order.status !== 'pending_payment') return json({ status: order.status });

  const alipay = alipayConfig();
  if (alipay) {
    try {
      const result = await queryTrade(orderNo, alipay);
      if (
        result.tradeStatus === 'TRADE_SUCCESS' ||
        result.tradeStatus === 'TRADE_FINISHED'
      ) {
        const cents = Math.round(Number(result.totalAmount || '0') * 100);
        const updated = await markOrderPaid(orderNo, {
          provider: 'alipay',
          tradeNo: result.tradeNo,
          amount: cents || undefined,
        });
        return json({ status: updated?.status || order.status, verifiedBy: 'alipay' });
      }
    } catch (error) {
      console.error('[verify] 支付宝查单失败', error);
    }
  }

  const wechat = wechatConfig();
  if (wechat) {
    try {
      const result = await queryOrder(wechat, orderNo);
      if (result.tradeState === 'SUCCESS') {
        const updated = await markOrderPaid(orderNo, {
          provider: 'wechat',
          tradeNo: result.transactionId,
          amount: result.amountTotal,
        });
        return json({ status: updated?.status || order.status, verifiedBy: 'wechat' });
      }
    } catch (error) {
      console.error('[verify] 微信查单失败', error);
    }
  }

  return json({ status: order.status });
}
