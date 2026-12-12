import { markOrderPaid } from '@/lib/orders';
import { normalizeOrderNo } from '@/lib/util';
import { wechatConfig } from '@/lib/pay/config';
import { verifyAndDecryptNotify } from '@/lib/pay/wechat';

export const dynamic = 'force-dynamic';

/** 微信支付 APIv3 回调。验签 + AES-256-GCM 解密后落库。 */
export async function POST(req: Request) {
  const cfg = wechatConfig();
  if (!cfg) {
    return Response.json({ code: 'FAIL', message: '微信支付未配置' }, { status: 503 });
  }

  const rawBody = await req.text();
  const verification = verifyAndDecryptNotify(cfg, req.headers, rawBody);
  if (!verification.ok || !verification.transaction) {
    console.warn('[wechat] 回调校验失败', verification.reason);
    return Response.json({ code: 'FAIL', message: verification.reason || '校验失败' }, { status: 401 });
  }

  const tx = verification.transaction;
  if (tx.tradeState !== 'SUCCESS') {
    return Response.json({ code: 'SUCCESS', message: '忽略非成功状态' });
  }
  if (tx.mchId && tx.mchId !== cfg.mchId) {
    return Response.json({ code: 'FAIL', message: '商户号不匹配' }, { status: 401 });
  }

  try {
    await markOrderPaid(normalizeOrderNo(tx.outTradeNo), {
      provider: 'wechat',
      tradeNo: tx.transactionId,
      amount: tx.amountTotal,
    });
    return Response.json({ code: 'SUCCESS', message: '成功' });
  } catch (error) {
    console.error('[wechat] 落库失败', error);
    // 返回 FAIL 让微信重试
    return Response.json({ code: 'FAIL', message: '处理失败' }, { status: 500 });
  }
}

export async function GET() {
  return Response.json({ code: 'SUCCESS', message: 'wechat notify endpoint' });
}
