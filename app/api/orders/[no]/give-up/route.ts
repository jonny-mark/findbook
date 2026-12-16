import { giveUpSearch, OrderError, publicOrderView } from '@/lib/orders';
import { fail, json, readBody } from '@/lib/http';
import { normalizeOrderNo } from '@/lib/util';
import { userIdFromRequest } from '@/lib/user';

export const dynamic = 'force-dynamic';

/** 搜索还没结束 → 放弃搜索，赏金原路退回 */
export async function POST(req: Request, { params }: { params: Promise<{ no: string }> }) {
  const userId = userIdFromRequest(req);
  try {
    const body = await readBody(req);
    const { no } = await params;
    const order = await giveUpSearch(
      normalizeOrderNo(decodeURIComponent(no)),
      String(body.reason || ''),
    );
    if (order.userId !== userId) {
      return fail('这条搜索记录不属于当前浏览器', 403);
    }
    return json({ order: publicOrderView(order) });
  } catch (error) {
    if (error instanceof OrderError) return fail(error.message, error.status);
    console.error('[give-up] 失败', error);
    return fail('操作失败，稍后再试', 500);
  }
}
