import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

/**
 * 后台（猎户的小屋）登录。
 * 入口地址：/admin=jonny —— 不在任何导航里出现，也不写进 sitemap。
 * 账号密码优先读环境变量，其次用内置默认值（上线前务必改掉）。
 */
export const ADMIN_COOKIE = 'ls_hunter';
const SESSION_HOURS = 12;

export function adminCredentials(): { username: string; password: string } {
  return {
    username: process.env.ADMIN_USERNAME || 'jonny9',
    password: process.env.ADMIN_PASSWORD || 'tyuinsadbhsf&nj',
  };
}

function secret(): string {
  return (
    process.env.APP_SECRET ||
    process.env.ADMIN_PASSWORD ||
    process.env.DOWNLOAD_SECRET ||
    'lamp-and-shelf-dev-secret'
  );
}

function sign(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('base64url').slice(0, 32);
}

export function createSession(username: string): string {
  const exp = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  const payload = `${username}.${exp}`;
  return `${Buffer.from(payload, 'utf8').toString('base64url')}.${sign(payload)}`;
}

export function verifySession(token: string | undefined): { username: string; exp: number } | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, signature] = token.split('.');
  let payload: string;
  try {
    payload = Buffer.from(encoded, 'base64url').toString('utf8');
  } catch {
    return null;
  }
  const expected = sign(payload);
  try {
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  const [username, exp] = payload.split('.');
  const expires = Number(exp);
  if (!username || !Number.isFinite(expires) || expires < Date.now()) return null;
  return { username, exp: expires };
}

export function checkPassword(input: { username?: string; password?: string }): boolean {
  const creds = adminCredentials();
  const user = (input.username || '').trim();
  const pass = input.password || '';
  const userOk = user === creds.username;
  const passOk =
    pass.length === creds.password.length &&
    (() => {
      try {
        return timingSafeEqual(Buffer.from(pass), Buffer.from(creds.password));
      } catch {
        return false;
      }
    })();
  return userOk && passOk;
}

/** 服务端组件 / 路由处理器：读 cookie */
export async function isAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  return Boolean(verifySession(cookieStore.get(ADMIN_COOKIE)?.value));
}

export function isAdminRequest(req: Request): boolean {
  const cookie = req.headers.get('cookie') || '';
  const match = cookie.match(new RegExp(`${ADMIN_COOKIE}=([^;]+)`));
  if (!match) return false;
  return Boolean(verifySession(decodeURIComponent(match[1])));
}

export const ADMIN_TTL_SECONDS = SESSION_HOURS * 60 * 60;
