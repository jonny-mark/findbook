import { findOrder, markOrderPaid } from '@/lib/orders';
import { fail, json } from '@/lib/http';
import { normalizeOrderNo } from '@/lib/util';
import { resolveAlipay, resolveWechat } from '@/lib/pay/config';
import { queryTrade } from '@/lib/pay/alipay';
import { queryOrder } from '@/lib/pay/wechat';

export const dynamic = 'force-dynamic';

/** 从支付渠道跳回来时主动核对一次，异步通知慢几秒也不至于卡在「待打赏」 */
export async function POST(_req: Request, { params }: { params: Promise<{ no: string }> }) {
  const { no } = await params;
  const orderNo = normalizeOrderNo(decodeURIComponent(no));
  const order = await findOrder(orderNo);
  if (!order) return fail('找不到这条搜索记录', 404);
  if (order.status !== 'awaiting_tip') return json({ status: order.status });

  const alipay = await resolveAlipay();
  if (alipay) {
    try {
      const result = await queryTrade(orderNo, alipay);
      if (result.tradeStatus === 'TRADE_SUCCESS' || result.tradeStatus === 'TRADE_FINISHED') {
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

  const wechat = await resolveWechat();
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
