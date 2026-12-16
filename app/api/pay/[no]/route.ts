import QRCode from 'qrcode';
import { findOrder } from '@/lib/orders';
import { fail, json, readBody } from '@/lib/http';
import { clientIp, rateLimit } from '@/lib/ratelimit';
import { normalizeOrderNo, absoluteUrl } from '@/lib/util';
import { payAvailability, resolveAlipay, resolveWechat } from '@/lib/pay/config';
import { buildPagePayUrl } from '@/lib/pay/alipay';
import { createNativeOrder } from '@/lib/pay/wechat';

export const dynamic = 'force-dynamic';
// Vercel 函数超时：搜索/下载要联网，默认 10s 往往不够
export const maxDuration = 60;

/**
 * 发起打赏支付：
 *   { mode: 'alipay', url }          跳支付宝收银台（电脑网站支付）
 *   { mode: 'wechat', qr, codeUrl }  微信 Native 扫码
 *   { mode: 'demo' }                 演示沙箱
 */
export async function POST(req: Request, { params }: { params: Promise<{ no: string }> }) {
  const ip = clientIp(req);
  const limit = rateLimit(`pay:${ip}`, 30, 10 * 60 * 1000);
  if (!limit.ok) return fail('操作太频繁了，稍后再试', 429);

  const { no } = await params;
  const orderNo = normalizeOrderNo(decodeURIComponent(no));
  const order = await findOrder(orderNo);
  if (!order) return fail('找不到这条搜索记录', 404);
  if (order.status !== 'awaiting_tip') {
    return fail('这条搜索记录已经打过赏了', 409, { status: order.status });
  }

  const body = await readBody(req);
  const provider = String(body.provider || 'alipay');
  const availability = await payAvailability();

  if (provider === 'alipay' && availability.alipay) {
    const cfg = await resolveAlipay();
    if (!cfg) return fail('支付宝参数不完整', 500);
    const url = buildPagePayUrl({
      appId: cfg.appId,
      privateKey: cfg.privateKey,
      gateway: cfg.gateway,
      outTradeNo: order.orderNo,
      amountCents: order.amount,
      subject: `灯下寻书 · 寻书打赏（${order.book.title}）`.slice(0, 120),
      notifyUrl: absoluteUrl('/api/pay/alipay/notify'),
      returnUrl: absoluteUrl(`/orders/${order.orderNo}?paid=1&from=alipay`),
    });
    return json({ mode: 'alipay', url });
  }

  if (provider === 'wechat' && availability.wechat) {
    const cfg = await resolveWechat();
    if (!cfg) return fail('微信支付参数不完整', 500);
    try {
      const { codeUrl } = await createNativeOrder(cfg, {
        outTradeNo: order.orderNo,
        description: `灯下寻书 寻书打赏 ${order.book.title}`.slice(0, 120),
        totalCents: order.amount,
        notifyUrl: absoluteUrl('/api/pay/wechat/notify'),
      });
      const qr = await QRCode.toDataURL(codeUrl, {
        errorCorrectionLevel: 'M',
        margin: 1,
        width: 560,
        color: { dark: '#211C17ff', light: '#00000000' },
      });
      return json({ mode: 'wechat', qr, codeUrl });
    } catch (error) {
      console.error('[pay] 微信下单失败', error);
      return fail('微信支付暂时不可用，可以换支付宝试试', 502);
    }
  }

  if (availability.demo) return json({ mode: 'demo' });
  return fail('还没有配置可用的支付通道', 503);
}
