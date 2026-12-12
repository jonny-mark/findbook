import { createHash, timingSafeEqual } from 'node:crypto';

/** 后台令牌校验：ADMIN_TOKEN 未设置时后台整体关闭 */
export function adminEnabled(): boolean {
  return Boolean((process.env.ADMIN_TOKEN || '').trim());
}

function digest(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}

export function isAdmin(req: Request): boolean {
  const expected = (process.env.ADMIN_TOKEN || '').trim();
  if (!expected) return false;
  const provided = (req.headers.get('x-admin-token') || '').trim();
  if (!provided) return false;
  try {
    return timingSafeEqual(digest(provided), digest(expected));
  } catch {
    return false;
  }
}
