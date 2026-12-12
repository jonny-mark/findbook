import { findOrder, OrderError, requestRefund } from '@/lib/orders';
import { fail, json, readBody } from '@/lib/http';
import { clientIp, rateLimit } from '@/lib/ratelimit';
import { normalizeOrderNo } from '@/lib/util';

export const dynamic = 'force-dynamic';

/** 支付后申请退款：状态转为「待处理」 */
export async function POST(req: Request, { params }: { params: { no: string } }) {
  const ip = clientIp(req);
  const limit = rateLimit(`refund:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.ok) return fail('操作太频繁了，稍后再试', 429);

  const orderNo = normalizeOrderNo(decodeURIComponent(params.no));
  const existing = await findOrder(orderNo);
  if (!existing) return fail('找不到这笔委托', 404);

  try {
    const body = await readBody(req);
    const order = await requestRefund(orderNo, String(body.reason || ''));
    return json({ status: order.status, label: '待处理', order });
  } catch (error) {
    if (error instanceof OrderError) return fail(error.message, error.status);
    console.error('[refund] 失败', error);
    return fail('提交退款申请失败，请稍后再试', 500);
  }
}
