import { randomInt } from 'node:crypto';

/** 搜索编号：FB-XXXX-XXXX-XXXX（去掉了容易混淆的 0/O/1/I） */
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function newOrderNo(): string {
  const block = (len: number) =>
    Array.from({ length: len }, () => ALPHABET[randomInt(0, ALPHABET.length)]).join('');
  return `FB-${block(4)}-${block(4)}-${block(4)}`;
}

export function normalizeOrderNo(input: string): string {
  const raw = (input || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const body = raw.startsWith('FB') ? raw.slice(2) : raw;
  if (body.length !== 12) return (input || '').trim().toUpperCase();
  return `FB-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`;
}

export function nowISO(): string {
  return new Date().toISOString();
}

/** 站点对外地址：用于支付回调与跳转 */
export function absoluteUrl(path: string): string {
  const base =
    process.env.PUBLIC_BASE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
    `http://127.0.0.1:${process.env.PORT || 3100}`;
  return `${base.replace(/\/$/, '')}${path}`;
}
