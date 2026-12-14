import { NextResponse, type NextRequest } from 'next/server';

const USER_COOKIE = 'ls_reader';

/**
 * 第一次访问就发一个匿名读者 ID，让「我的订单」「历史」认得同一个人。
 * 不追踪、不建画像，只作为订单归属的一把钥匙。
 */
export function middleware(request: NextRequest) {
  const existing = request.cookies.get(USER_COOKIE)?.value;
  if (existing) return NextResponse.next();

  const id = `r_${crypto.randomUUID().replace(/-/g, '')}`;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-reader-id', id);
  requestHeaders.set('cookie', `${request.headers.get('cookie') ? `${request.headers.get('cookie')}; ` : ''}${USER_COOKIE}=${id}`);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.cookies.set({
    name: USER_COOKIE,
    value: id,
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)'],
};
