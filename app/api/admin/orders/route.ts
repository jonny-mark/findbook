import { isAdminRequest } from '@/lib/adminAuth';
import { fail, json } from '@/lib/http';
import { listAllOrders, resolveHunt } from '@/lib/orders';
import { animalById } from '@/lib/animals';

export const dynamic = 'force-dynamic';

/** 打赏页数据：全部搜索记录 + 状态/时间/关键词筛选 */
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return fail('未登录', 401);

  const url = new URL(req.url);
  const status = url.searchParams.get('status') || '';
  const keyword = url.searchParams.get('q') || '';
  const from = url.searchParams.get('from') || '';
  const to = url.searchParams.get('to') || '';
  const scope = url.searchParams.get('scope') || '';

  let orders = await listAllOrders({ status, keyword, from, to });
  if (scope === 'after-sales') {
    orders = orders.filter((o) => o.status === 'after_sales' || o.status === 'refunded' || o.status === 'after_sales_rejected');
  }
  orders = await Promise.all(orders.map((order) => resolveHunt(order)));

  const counts = {
    total: orders.length,
    awaiting: orders.filter((o) => o.status === 'awaiting_tip').length,
    searching: orders.filter((o) => o.status === 'searching').length,
    delivered: orders.filter((o) => o.status === 'delivered').length,
    afterSales: orders.filter((o) => o.status === 'after_sales').length,
    refunded: orders.filter((o) => o.status === 'refunded').length,
    failed: orders.filter((o) => o.status === 'failed').length,
    gaveUp: orders.filter((o) => o.status === 'gave_up').length,
    revenue: orders
      .filter((o) => o.status === 'delivered' || o.status === 'after_sales' || o.status === 'after_sales_rejected')
      .reduce((sum, o) => sum + o.amount, 0),
    refundedAmount: orders.reduce((sum, o) => sum + (o.refund?.amount || 0), 0),
  };

  return json({
    counts,
    orders: orders.map((order) => ({
      orderNo: order.orderNo,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      status: order.status,
      animal: order.animal,
      animalName: animalById(order.animal).name,
      amount: order.amount,
      book: order.book,
      message: order.message,
      contact: order.contact,
      agreementAt: order.agreement?.at,
      payment: order.payment,
      hunt: order.hunt,
      afterSales: order.afterSales,
      refund: order.refund,
      timeline: order.timeline,
      userId: order.userId,
      meta: order.meta,
    })),
  });
}
