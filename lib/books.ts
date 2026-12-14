import { catalog, catalogById, catalogSearch, type CatalogBook } from '@/data/catalog';
import type { BookMeta, LegalChannel } from './types';

const TIMEOUT_MS = 6500;
const CACHE_TTL = 10 * 60 * 1000;

const cache = new Map<string, { at: number; hits: SearchHit[] }>();

export interface SearchHit {
  book: BookMeta;
  /** 0–100，给用户看的「像不像」 */
  confidence: number;
  providerLabel: string;
}

function designFor(book: CatalogBook) {
  return { palette: book.palette, design: book.design };
}

export function channelsFor(book: BookMeta): LegalChannel[] {
  const list: LegalChannel[] = [];
  const titleQ = encodeURIComponent(
    [book.title, book.authors?.[0]].filter(Boolean).join(' ').slice(0, 120),
  );
  const isbn = (book.isbn || '').replace(/[^0-9Xx]/g, '');

  for (const channel of book.channels || []) list.push(channel);

  if (isbn) {
    list.push({
      kind: 'library',
      label: '国家图书馆 · 馆藏检索',
      url: `https://opac.nlc.cn/F?func=find-b&find_code=ISB&request=${isbn}`,
      note: '免费办证后可预约阅览',
    });
  }
  list.push({
    kind: 'borrow',
    label: 'Open Library · 查看/借阅',
    url: `https://openlibrary.org/search?q=${titleQ}`,
    note: '部分书目支持在线借阅一小时',
  });
  list.push({
    kind: 'buy',
    label: '豆瓣 · 版本与书评',
    url: `https://search.douban.com/book/subject_search?search_text=${titleQ}`,
    note: '核对版本、译者与印次',
  });
  return list;
}

function catalogToMeta(book: CatalogBook): BookMeta {
  return {
    key: `catalog:${book.id}`,
    title: book.title,
    subtitle: book.subtitle,
    authors: book.authors,
    publisher: book.publisher,
    year: book.year,
    isbn: book.isbn,
    pages: book.pages,
    language: book.language,
    categories: book.categories,
    toc: book.toc,
    summary: book.summary,
    source: 'catalog',
    sourceUrl: `https://openlibrary.org/search?q=${encodeURIComponent(book.title)}`,
    channels: book.pd
      ? [
          { kind: 'public-domain', label: book.pd.label, url: book.pd.url, note: '已进入公有领域，可合法获取全文' },
        ]
      : undefined,
    ...designFor(book),
  };
}

export function metaFromKey(key: string): BookMeta | null {
  const [source, id] = key.split(':');
  if (source !== 'catalog' || !id) return null;
  const book = catalogById(id);
  return book ? catalogToMeta(book) : null;
}

async function getJson(url: string): Promise<unknown | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as unknown;
  } catch {
    return null;
  }
}

interface GoogleVolume {
  id?: string;
  volumeInfo?: {
    title?: string;
    subtitle?: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    description?: string;
    industryIdentifiers?: { type?: string; identifier?: string }[];
    pageCount?: number;
    language?: string;
    categories?: string[];
    imageLinks?: { thumbnail?: string; smallThumbnail?: string };
    infoLink?: string;
  };
}

async function searchGoogle(query: string): Promise<SearchHit[]> {
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(
    query,
  )}&maxResults=8&printType=books&orderBy=relevance`;
  const json = (await getJson(url)) as { items?: GoogleVolume[] } | null;
  if (!json?.items?.length) return [];

  return json.items
    .map((item, index) => {
      const v = item.volumeInfo;
      if (!v?.title) return null;
      const isbn =
        v.industryIdentifiers?.find((i) => i.type === 'ISBN_13')?.identifier ||
        v.industryIdentifiers?.find((i) => i.type === 'ISBN_10')?.identifier;
      const cover = (v.imageLinks?.thumbnail || v.imageLinks?.smallThumbnail || '').replace(
        'http://',
        'https://',
      );
      const book: BookMeta = {
        key: `google:${item.id || index}`,
        title: v.title,
        subtitle: v.subtitle,
        authors: v.authors?.slice(0, 3) || ['佚名'],
        publisher: v.publisher,
        year: v.publishedDate?.slice(0, 4),
        isbn,
        pages: v.pageCount,
        language: v.language,
        categories: v.categories?.slice(0, 3) || [],
        coverUrl: cover || undefined,
        summary: v.description ? v.description.replace(/<[^>]+>/g, '').slice(0, 400) : undefined,
        source: 'google',
        sourceUrl: v.infoLink,
      };
      return {
        book,
        confidence: Math.max(35, 92 - index * 7),
        providerLabel: 'Google Books',
      } satisfies SearchHit;
    })
    .filter((hit): hit is SearchHit => Boolean(hit));
}

interface OpenLibraryDoc {
  key?: string;
  title?: string;
  subtitle?: string;
  author_name?: string[];
  first_publish_year?: number;
  publisher?: string[];
  isbn?: string[];
  number_of_pages_median?: number;
  language?: string[];
  subject?: string[];
  cover_i?: number;
}

async function searchOpenLibrary(query: string): Promise<SearchHit[]> {
  const fields = 'key,title,subtitle,author_name,first_publish_year,publisher,isbn,number_of_pages_median,subject,cover_i,language';
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=8&fields=${fields}`;
  const json = (await getJson(url)) as { docs?: OpenLibraryDoc[] } | null;
  if (!json?.docs?.length) return [];

  return json.docs
    .map((doc, index) => {
      if (!doc.title) return null;
      const cover = doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg` : undefined;
      const book: BookMeta = {
        key: `openlibrary:${(doc.key || '').replace('/works/', '') || index}`,
        title: doc.title,
        subtitle: doc.subtitle,
        authors: doc.author_name?.slice(0, 3) || ['佚名'],
        publisher: doc.publisher?.[0],
        year: doc.first_publish_year ? String(doc.first_publish_year) : undefined,
        isbn: doc.isbn?.[0],
        pages: doc.number_of_pages_median,
        language: doc.language?.[0],
        categories: doc.subject?.slice(0, 3) || [],
        coverUrl: cover,
        source: 'openlibrary',
        sourceUrl: doc.key ? `https://openlibrary.org${doc.key}` : undefined,
      };
      return {
        book,
        confidence: Math.max(30, 84 - index * 6),
        providerLabel: 'Open Library',
      } satisfies SearchHit;
    })
    .filter((hit): hit is SearchHit => Boolean(hit));
}

/** 合并去重：同名 + 同作者视为同一本 */
function dedupe(hits: SearchHit[]): SearchHit[] {
  const seen = new Set<string>();
  const out: SearchHit[] = [];
  for (const hit of hits) {
    const sig = `${hit.book.title.replace(/\s/g, '')}|${(hit.book.authors[0] || '').replace(/\s/g, '')}`;
    if (seen.has(sig)) continue;
    seen.add(sig);
    out.push(hit);
  }
  return out;
}

/**
 * 初步搜索：内置馆藏库 + Google Books + Open Library。
 * 任何一路失败都只是少几条结果，不会让整个搜索失败。
 */
export async function searchBooks(query: string): Promise<SearchHit[]> {
  const q = query.trim();
  if (!q) return [];

  const cached = cache.get(q);
  if (cached && Date.now() - cached.at < CACHE_TTL) return cached.hits;

  const localHits: SearchHit[] = catalogSearch(q)
    .slice(0, 6)
    .map((book, index) => ({
      book: catalogToMeta(book),
      confidence: Math.max(55, 96 - index * 8),
      providerLabel: '馆藏库',
    }));

  const [google, openlibrary] = await Promise.all([searchGoogle(q), searchOpenLibrary(q)]);

  const hits = dedupe([...localHits, ...google, ...openlibrary]).slice(0, 12);
  cache.set(q, { at: Date.now(), hits });
  return hits;
}

/** 首页展示用：随机抽若干本馆藏 */
export function shelfSample(count = 12): BookMeta[] {
  return catalog.slice(0, count).map(catalogToMeta);
}

export function allCatalogMeta(): BookMeta[] {
  return catalog.map(catalogToMeta);
}
