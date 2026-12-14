import { searchBooks } from '@/lib/books';
import { encodeBookRef } from '@/lib/ref';
import { fail, json, readBody } from '@/lib/http';
import { clientIp, rateLimit } from '@/lib/ratelimit';
import { recordSearch } from '@/lib/history';
import { userIdFromRequest } from '@/lib/user';

export const dynamic = 'force-dynamic';
// Vercel 函数超时：搜索/下载要联网，默认 10s 往往不够
export const maxDuration = 60;

/**
 * 初步搜索：不出钱、不排他，只把匹配到的书摆出来。
 * 结果里带一个签名的 ref，前端把它交给打赏页，避免书目被手改。
 */
export async function POST(req: Request) {
  const ip = clientIp(req);
  const limit = rateLimit(`search:${ip}`, 40, 5 * 60 * 1000);
  if (!limit.ok) return fail(`搜索太频繁了，请 ${limit.retryAfter} 秒后再试`, 429);

  try {
    const body = await readBody(req);
    const query = String(body.q || '').trim();
    if (query.length < 2) return fail('至少给我两个字符的线索（书名、书号、作者都行）');

    const hits = await searchBooks(query);
    void recordSearch(userIdFromRequest(req), query);
    return json({
      query,
      count: hits.length,
      hits: hits.map((hit) => ({
        book: hit.book,
        confidence: hit.confidence,
        providerLabel: hit.providerLabel,
        ref: encodeBookRef(hit.book),
      })),
    });
  } catch (error) {
    console.error('[search] 失败', error);
    return fail('初步搜索出了点问题，稍后再试或把线索发给猎户的邮箱', 500);
  }
}
