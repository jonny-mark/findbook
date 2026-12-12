import { findOrder } from '@/lib/orders';
import { fail, json } from '@/lib/http';
import { clientIp, rateLimit } from '@/lib/ratelimit';
import { maskContact } from '@/lib/format';
import { normalizeOrderNo } from '@/lib/util';

export const dynamic = 'force-dynamic';

/**
 * 订单号即凭证（12 位随机，60 bit 熵），拿到号的人可以查看自己的订单。
 * 联系方式在这里做打码返回。
 */
export async function GET(req: Request, { params }: { params: { no: string } }) {
  const ip = clientIp(req);
  const limit = rateLimit(`lookup:${ip}`, 60, 5 * 60 * 1000);
  if (!limit.ok) return fail('查询太频繁了，稍等一下', 429);

  const orderNo = normalizeOrderNo(decodeURIComponent(params.no));
  const order = await findOrder(orderNo);
  if (!order) return fail('找不到这笔委托，请核对订单号', 404);

  return json({
    order: {
      ...order,
      contact: {
        email: order.contact.email ? maskContact({ email: order.contact.email }) : undefined,
        wechat: order.contact.wechat ? maskContact({ wechat: order.contact.wechat }) : undefined,
        phone: order.contact.phone ? maskContact({ phone: order.contact.phone }) : undefined,
      },
    },
  });
}
