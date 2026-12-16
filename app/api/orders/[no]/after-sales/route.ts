import { addAfterSalesMessage, openAfterSales, OrderError, publicOrderView } from '@/lib/orders';
import { fail, json, readBody } from '@/lib/http';
import { normalizeOrderNo } from '@/lib/util';
import { userIdFromRequest } from '@/lib/user';

export const dynamic = 'force-dynamic';

/** 已交付后申请售后 → 状态变「猎户审核中」 */
export async function POST(req: Request, { params }: { params: Promise<{ no: string }> }) {
  const userId = userIdFromRequest(req);
  try {
    const body = await readBody(req);
    const { no } = await params;
    const order = await openAfterSales(normalizeOrderNo(decodeURIComponent(no)), {
      reason: String(body.reason || ''),
      wechat: body.wechat ? String(body.wechat) : undefined,
      userId,
    });
    return json({ order: publicOrderView(order) });
  } catch (error) {
    if (error instanceof OrderError) return fail(error.message, error.status);
    console.error('[after-sales] 失败', error);
    return fail('提交售后失败，稍后再试', 500);
  }
}

/** 售后会话里追加一条留言（买家侧） */
export async function PUT(req: Request, { params }: { params: Promise<{ no: string }> }) {
  const userId = userIdFromRequest(req);
  try {
    const body = await readBody(req);
    const { no } = await params;
    const order = await addAfterSalesMessage(normalizeOrderNo(decodeURIComponent(no)), {
      role: 'user',
      text: String(body.text || ''),
      wechat: body.wechat ? String(body.wechat) : undefined,
      userId,
    });
    return json({ order: publicOrderView(order) });
  } catch (error) {
    if (error instanceof OrderError) return fail(error.message, error.status);
    console.error('[after-sales] 留言失败', error);
    return fail('留言失败，稍后再试', 500);
  }
}
