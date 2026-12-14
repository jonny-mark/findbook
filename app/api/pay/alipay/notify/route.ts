import { markOrderPaid, OrderError } from '@/lib/orders';
import { text } from '@/lib/http';
import { normalizeOrderNo } from '@/lib/util';
import { resolveAlipay } from '@/lib/pay/config';
import { verifyNotify } from '@/lib/pay/alipay';

export const dynamic = 'force-dynamic';

/** 支付宝异步通知；必须回纯文本 success，否则支付宝会一直重试 */
export async function POST(req: Request) {
  const cfg = await resolveAlipay();
  if (!cfg) return text('failure', 500);

  let params: Record<string, string> = {};
  try {
    const form = await req.formData();
    form.forEach((value, key) => {
      params[key] = String(value);
    });
  } catch {
    return text('failure', 400);
  }

  if (!verifyNotify(params, cfg.publicKey)) {
    console.warn('[alipay] 通知验签失败', { orderNo: params.out_trade_no });
    return text('failure', 400);
  }
  if (params.app_id && params.app_id !== cfg.appId) {
    console.warn('[alipay] app_id 不匹配', params.app_id);
    return text('failure', 400);
  }

  const status = params.trade_status;
  if (status !== 'TRADE_SUCCESS' && status !== 'TRADE_FINISHED') return text('success');

  const orderNo = normalizeOrderNo(params.out_trade_no || '');
  const cents = Math.round(Number(params.total_amount || '0') * 100);

  try {
    await markOrderPaid(orderNo, {
      provider: 'alipay',
      tradeNo: params.trade_no,
      amount: cents || undefined,
    });
    return text('success');
  } catch (error) {
    if (error instanceof OrderError) {
      console.warn('[alipay] 搜索状态异常', error.message);
      return text('success');
    }
    console.error('[alipay] 处理通知失败', error);
    return text('failure', 500);
  }
}

export async function GET() {
  return text('alipay notify endpoint');
}
