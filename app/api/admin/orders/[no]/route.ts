import { adminAct, OrderError, type AdminAction } from '@/lib/orders';
import { adminEnabled, isAdmin } from '@/lib/admin';
import { fail, json, readBody } from '@/lib/http';
import { normalizeOrderNo } from '@/lib/util';

export const dynamic = 'force-dynamic';

const ACTIONS: AdminAction[] = [
  'mark-paid',
  'mark-delivered',
  'refund-approve',
  'refund-reject',
  'cancel',
];

export async function POST(req: Request, { params }: { params: { no: string } }) {
  if (!adminEnabled()) return fail('后台未启用：请先设置 ADMIN_TOKEN', 503);
  if (!isAdmin(req)) return fail('令牌不正确', 401);

  const body = await readBody(req);
  const action = String(body.action || '') as AdminAction;
  if (!ACTIONS.includes(action)) return fail('不支持的操作', 400);

  try {
    const order = await adminAct(
      normalizeOrderNo(decodeURIComponent(params.no)),
      action,
      body.note ? String(body.note) : undefined,
    );
    return json({ ok: true, order });
  } catch (error) {
    if (error instanceof OrderError) return fail(error.message, error.status);
    console.error('[admin] 操作失败', error);
    return fail('操作失败', 500);
  }
}
