import { createOrder, normalizeContact, normalizeItems, OrderError } from '@/lib/orders';
import { fail, json, readBody } from '@/lib/http';
import { clientIp, rateLimit } from '@/lib/ratelimit';

export const dynamic = 'force-dynamic';

/** 创建寻书委托（下单） */
export async function POST(req: Request) {
  const ip = clientIp(req);
  const limit = rateLimit(`order:${ip}`, 8, 10 * 60 * 1000);
  if (!limit.ok) {
    return fail(`下单太频繁了，请 ${limit.retryAfter} 秒后再试`, 429);
  }

  try {
    const body = await readBody(req);
    const order = await createOrder({
      items: body.items,
      contact: body.contact,
      message: body.message,
    });
    return json(
      {
        orderNo: order.orderNo,
        amount: order.amount,
        quote: order.quote,
        payUrl: `/pay/${order.orderNo}`,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof OrderError) return fail(error.message, error.status);
    console.error('[orders] 创建失败', error);
    return fail('下单失败，请稍后再试或直接发邮件给我', 500);
  }
}

/** 仅用于前端校验字段（不落库） */
export async function PUT(req: Request) {
  try {
    const body = await readBody(req);
    const items = normalizeItems(body.items);
    const contact = normalizeContact(body.contact);
    return json({ ok: true, count: items.length, contact });
  } catch (error) {
    if (error instanceof OrderError) return fail(error.message, error.status);
    return fail('校验失败', 400);
  }
}
