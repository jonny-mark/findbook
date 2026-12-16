import { loadOrderResolved, publicOrderView } from '@/lib/orders';
import { fail, json } from '@/lib/http';
import { normalizeOrderNo } from '@/lib/util';
import { clientIp, rateLimit } from '@/lib/ratelimit';

export const dynamic = 'force-dynamic';
// Vercel 函数超时：搜索/下载要联网，默认 10s 往往不够
export const maxDuration = 60;

/** 搜索状态（会顺手把到点的猎物结算掉），供记录页轮询 */
export async function GET(req: Request, { params }: { params: Promise<{ no: string }> }) {
  const ip = clientIp(req);
  const limit = rateLimit(`lookup:${ip}`, 120, 5 * 60 * 1000);
  if (!limit.ok) return fail('查得太频繁了，歇一下', 429);

  const { no } = await params;
  const orderNo = normalizeOrderNo(decodeURIComponent(no));
  const order = await loadOrderResolved(orderNo);
  if (!order) return fail('找不到这条搜索记录', 404);

  return json(
    { order: publicOrderView(order) },
    { headers: { 'cache-control': 'no-store' } },
  );
}
