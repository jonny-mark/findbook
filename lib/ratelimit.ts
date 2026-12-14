/**
 * 极简内存限流（单实例）。用于挡住刷单与撞搜索编号：
 * 单实例够用；多实例部署请换成 Upstash 的 INCR + EXPIRE。
 */
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfter: number;
}

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfter: 0 };
  }
  bucket.count += 1;
  if (bucket.count > limit) {
    return { ok: false, remaining: 0, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { ok: true, remaining: limit - bucket.count, retryAfter: 0 };
}

export function clientIp(req: Request): string {
  const headers = req.headers;
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return headers.get('x-real-ip') || 'local';
}

// 防止内存在长跑进程里无限增长
if (typeof globalThis !== 'undefined') {
  const g = globalThis as unknown as { __rlSweep?: boolean };
  if (!g.__rlSweep) {
    g.__rlSweep = true;
    const sweep = setInterval(() => {
      const now = Date.now();
      for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
    }, 60_000);
    (sweep as unknown as { unref?: () => void }).unref?.();
  }
}
