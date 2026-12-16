import { cookies } from 'next/headers';
import { randomUUID } from 'node:crypto';

export const USER_COOKIE = 'ls_reader';

/**
 * 匿名读者身份：不登录、不收集手机号，只用一个 cookie 记住「还是你」。
 * 由 middleware 在第一次访问时写入，之后「我的搜索记录」「历史搜索」都靠它。
 */
export function newUserId(): string {
  return `r_${randomUUID().replace(/-/g, '')}`;
}

/** 服务端组件里读 */
export async function currentUserId(): Promise<string> {
  const value = (await cookies()).get(USER_COOKIE)?.value;
  return value || '';
}

/** 路由处理器里读（middleware 已保证有值；这里兜底用请求头） */
export function userIdFromRequest(req: Request): string {
  const cookie = req.headers.get('cookie') || '';
  const match = cookie.match(new RegExp(`${USER_COOKIE}=([^;]+)`));
  if (match) return decodeURIComponent(match[1]);
  return req.headers.get('x-reader-id') || '';
}

/** 只给用户看自己那部分信息 */
export function maskContactLine(contact: { email?: string; wechat?: string; phone?: string }): string {
  if (contact.email) {
    const [name, domain] = contact.email.split('@');
    if (!domain) return contact.email;
    return `${name.slice(0, 2)}${'*'.repeat(Math.max(2, name.length - 2))}@${domain}`;
  }
  if (contact.wechat) {
    return contact.wechat.length <= 2 ? contact.wechat : `${contact.wechat.slice(0, 2)}***`;
  }
  if (contact.phone) {
    const value = contact.phone.replace(/\s/g, '');
    return value.length >= 7 ? `${value.slice(0, 3)}****${value.slice(-3)}` : value;
  }
  return '未填写';
}
