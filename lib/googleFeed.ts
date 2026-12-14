/**
 * Google Books 的旧版 GData feed。
 *
 * 新版 JSON 接口（www.googleapis.com/books/v1）在共享出口 IP 上经常直接 429，
 * 而这个 Atom feed 仍然可用，而且中文书的 dc:description 常常就是一整段
 * 「本书共分…第一章…第二章…」——正好用来抽出章节、或者至少给用户一段可读简介。
 */
import type { BookMeta } from './types';

const TIMEOUT_MS = 6500;

export function decodeEntities(text: string): string {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&amp;/g, '&');
}

function pick(entry: string, tag: string): string | undefined {
  const match = entry.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  if (!match) return undefined;
  const value = decodeEntities(match[1]).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return value || undefined;
}

function pickHref(entry: string, rel: string): string | undefined {
  const pattern = new RegExp(`<link[^>]*rel='${rel}'[^>]*href='([^']+)'`);
  const match = entry.match(pattern);
  if (!match) return undefined;
  return decodeEntities(match[1]).replace(/^http:\/\//, 'https://');
}

function pagesFrom(format?: string): number | undefined {
  if (!format) return undefined;
  const match = format.match(/(\d{2,5})\s*pages?/i);
  if (match) return Number(match[1]);
  const bare = format.match(/^(\d{2,5})$/);
  return bare ? Number(bare[1]) : undefined;
}

function firstSentence(text?: string): string | undefined {
  if (!text) return undefined;
  const cleaned = text.replace(/\s+/g, ' ').trim();
  const cut = cleaned.split(/(?<=[。！？.!?])\s*/)[0];
  const line = (cut || cleaned).slice(0, 140);
  return line.length > 12 ? line : undefined;
}

/** 在 feed 里搜一遍，返回归一化后的书目 */
export async function searchGoogleFeed(query: string, limit = 6): Promise<BookMeta[]> {
  const url =
    `https://books.google.com/books/feeds/volumes?q=${encodeURIComponent(query)}` +
    `&max-results=${limit}`;

  let xml: string;
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'user-agent': 'lamp-and-shelf/1.0', accept: 'application/atom+xml' },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    xml = await res.text();
  } catch {
    return [];
  }

  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => m[1]);
  const books: BookMeta[] = [];

  for (const [index, entry] of entries.entries()) {
    const title = pick(entry, 'dc:title');
    if (!title) continue;

    const description = pick(entry, 'dc:description');
    const publisher = pick(entry, 'dc:publisher');
    const date = pick(entry, 'dc:date');
    const creators = [...entry.matchAll(/<dc:creator[^>]*>([\s\S]*?)<\/dc:creator>/g)]
      .map((m) => decodeEntities(m[1]).trim())
      .filter(Boolean);

    const cover =
      pickHref(entry, 'http://schemas.google.com/books/2008/thumbnail') ||
      (entry.match(/books\/content\?id=([\w-]+)/)
        ? `https://books.google.com/books/content?id=${entry.match(/books\/content\?id=([\w-]+)/)![1]}&printsec=frontcover&img=1&zoom=1`
        : undefined);

    books.push({
      key: `googlefeed:${pickHref(entry, 'http://schemas.google.com/books/2008/info')?.match(/id=([\w-]+)/)?.[1] || index}`,
      title,
      authors: creators.slice(0, 3).length ? creators.slice(0, 3) : ['佚名'],
      publisher,
      year: date?.slice(0, 4),
      pages: pagesFrom(pick(entry, 'dc:format')),
      categories: [],
      coverUrl: cover,
      summary: description ? description.slice(0, 400) : undefined,
      firstLine: firstSentence(description),
      source: 'google',
      sourceUrl: pickHref(entry, 'http://schemas.google.com/books/2008/info'),
    });
  }

  return books;
}
