import { createHmac, timingSafeEqual } from 'node:crypto';
import type { BookMeta } from './types';

/**
 * 「初步搜索确认的那本书」通过 URL 传给打赏页。
 * 用 HMAC 签名，防止用户手改 URL 把一个 2.99 的搜索改成别的书/别的价格。
 */
function secret(): string {
  return (
    process.env.APP_SECRET ||
    process.env.DOWNLOAD_SECRET ||
    process.env.ADMIN_PASSWORD ||
    'lamp-and-shelf-dev-secret'
  );
}

function sign(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('base64url').slice(0, 22);
}

export function encodeBookRef(book: BookMeta): string {
  // 只带确认页需要展示的字段，控制 URL 长度
  const slim: BookMeta = {
    key: book.key,
    title: book.title,
    subtitle: book.subtitle,
    authors: book.authors.slice(0, 3),
    publisher: book.publisher,
    year: book.year,
    isbn: book.isbn,
    pages: book.pages,
    language: book.language,
    categories: (book.categories || []).slice(0, 3),
    coverUrl: book.coverUrl,
    toc: book.toc?.slice(0, 8),
    tocFrom: book.tocFrom,
    tocScan: book.tocScan,
    iaIds: book.iaIds?.slice(0, 2),
    summary: book.summary?.slice(0, 140),
    source: book.source,
    sourceUrl: book.sourceUrl,
    palette: book.palette,
    design: book.design,
  };
  const json = JSON.stringify(slim);
  const payload = Buffer.from(json, 'utf8').toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function decodeBookRef(ref: string): BookMeta | null {
  if (!ref || !ref.includes('.')) return null;
  const [payload, signature] = ref.split('.');
  if (!payload || !signature) return null;

  const expected = sign(payload);
  try {
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }

  try {
    const json = Buffer.from(payload, 'base64url').toString('utf8');
    const book = JSON.parse(json) as BookMeta;
    if (!book?.title || !book?.key) return null;
    return book;
  } catch {
    return null;
  }
}
