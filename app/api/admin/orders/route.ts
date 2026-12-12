import { adminEnabled, isAdmin } from '@/lib/admin';
import { fail, json } from '@/lib/http';
import { getStore } from '@/lib/store';
import type { Order } from '@/lib/types';

export const dynamic = 'force-dynamic';

function matches(order: Order, keyword: string): boolean {
  if (!keyword) return true;
  const haystack = [
    order.orderNo,
    order.contact.email,
    order.contact.wechat,
    order.contact.phone,
    order.message,
    ...order.items.flatMap((item) => [item.title, item.isbn, item.author, item.hint]),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return haystack.includes(keyword.toLowerCase());
}

export async function GET(req: Request) {
  if (!adminEnabled()) return fail('后台未启用：请先设置 ADMIN_TOKEN 环境变量', 503);
  if (!isAdmin(req)) return fail('令牌不正确', 401);

  const url = new URL(req.url);
  const status = url.searchParams.get('status') || '';
  const keyword = url.searchParams.get('q') || '';

  const orders = await getStore().list();
  const filtered = orders.filter(
    (order) => (!status || order.status === status) && matches(order, keyword),
  );

  return json({
    orders: filtered,
    counts: {
      total: orders.length,
      refundPending: orders.filter((o) => o.status === 'refund_pending').length,
      paid: orders.filter((o) => o.status === 'paid').length,
      revenue: orders
        .filter((o) => ['paid', 'delivered', 'refund_rejected'].includes(o.status))
        .reduce((sum, o) => sum + o.amount, 0),
    },
  });
}
