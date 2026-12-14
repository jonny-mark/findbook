import { createOrder, listUserOrders, OrderError, resolveHunt } from '@/lib/orders';
import { decodeBookRef } from '@/lib/ref';
import { metaFromKey } from '@/lib/books';
import { userIdFromRequest } from '@/lib/user';
import { clientIp, rateLimit } from '@/lib/ratelimit';
import { fail, json, readBody } from '@/lib/http';

export const dynamic = 'force-dynamic';
// Vercel 函数超时：搜索/下载要联网，默认 10s 往往不够
export const maxDuration = 60;

/** 我的搜索记录：只返回近三个月、且属于当前浏览器的那几笔 */
export async function GET(req: Request) {
  const userId = userIdFromRequest(req);
  if (!userId) return json({ orders: [] });

  const orders = await listUserOrders(userId, 3);
  const resolved = await Promise.all(orders.map((order) => resolveHunt(order)));

  return json({
    orders: resolved.map((order) => ({
      orderNo: order.orderNo,
      createdAt: order.createdAt,
      status: order.status,
      animal: order.animal,
      amount: order.amount,
      book: {
        title: order.book.title,
        authors: order.book.authors,
        coverUrl: order.book.coverUrl,
        palette: order.book.palette,
        design: order.book.design,
      },
      hunt: order.hunt
        ? {
            outcome: order.hunt.outcome,
            endsAt: order.hunt.endsAt,
            downloadExpiresAt: order.hunt.download?.expiresAt,
            downloadToken: order.hunt.download?.token,
          }
        : null,
      afterSales: order.afterSales ? { status: order.afterSales.status } : null,
      refund: order.refund ?? null,
    })),
  });
}

/** 创建搜索：书 + 伙计 + 支付前留言 + 联系方式 + 已同意的两份文件 */
export async function POST(req: Request) {
  const ip = clientIp(req);
  const userId = userIdFromRequest(req);
  if (!userId) return fail('浏览器身份没准备好，刷新一下页面再试', 400);

  const limit = rateLimit(`order:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.ok) return fail(`下单太频繁了，请 ${limit.retryAfter} 秒后再试`, 429);

  try {
    const body = await readBody(req);
    const refBook = decodeBookRef(String(body.ref || ''));
    if (!refBook) return fail('书目信息校验失败，请回到搜索页重新确认一次', 400);

    // ref 为了 URL 长度截断过目录与渠道；馆藏书目按 key 取回完整记录
    const book =
      refBook.source === 'catalog' ? metaFromKey(refBook.key) || refBook : refBook;

    const order = await createOrder({
      book,
      animal: String(body.animal || ''),
      message: body.message,
      contact: body.contact,
      agreement: body.agreement,
      userId,
      meta: {
        userAgent: (req.headers.get('user-agent') || '').slice(0, 180),
        ip,
      },
    });

    return json({ orderNo: order.orderNo, amount: order.amount, payUrl: `/pay/${order.orderNo}` }, { status: 201 });
  } catch (error) {
    if (error instanceof OrderError) return fail(error.message, error.status);
    console.error('[orders] 创建失败', error);
    return fail('创建搜索失败，稍后再试', 500);
  }
}
