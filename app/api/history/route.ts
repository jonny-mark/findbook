import { json } from '@/lib/http';
import { getSearchHistory } from '@/lib/history';
import { userIdFromRequest } from '@/lib/user';

export const dynamic = 'force-dynamic';

/** 这个浏览器最近搜过什么（只回查询词） */
export async function GET(req: Request) {
  const userId = userIdFromRequest(req);
  const queries = await getSearchHistory(userId);
  return json(
    { queries },
    { headers: { 'cache-control': 'no-store' } },
  );
}
