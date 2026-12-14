import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, ADMIN_TTL_SECONDS, checkPassword, createSession } from '@/lib/adminAuth';
import { fail, readBody } from '@/lib/http';
import { clientIp, rateLimit } from '@/lib/ratelimit';

export const dynamic = 'force-dynamic';

/** 猎户小屋的入口（/admin=jonny）提交的登录 */
export async function POST(req: Request) {
  const ip = clientIp(req);
  const limit = rateLimit(`admin-login:${ip}`, 8, 10 * 60 * 1000);
  if (!limit.ok) return fail(`尝试次数太多了，请 ${limit.retryAfter} 秒后再试`, 429);

  let body: { username?: string; password?: string } = {};
  try {
    body = (await readBody(req)) as typeof body;
  } catch {
    return fail('请求格式不正确', 400);
  }

  if (!checkPassword(body)) {
    return fail('账号或密码不对', 401);
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ADMIN_COOKIE,
    value: createSession((body.username || '').trim()),
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: ADMIN_TTL_SECONDS,
  });
  return response;
}
