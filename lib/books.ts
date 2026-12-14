import { catalog, catalogById, catalogSearch, type CatalogBook } from '@/data/catalog';
import type { BookMeta, LegalChannel } from './types';

const TIMEOUT_MS = 6500;
const CACHE_TTL = 10 * 60 * 1000;

/** 语言代码翻成中文，认不出来的返回 undefined（宁可不显示，也别甩个 heb 给用户） */
const LANGUAGE_LABELS: Record<string, string> = {
  eng: '英文',
  english: '英文',
  chi: '中文',
  zho: '中文',
  chinese: '中文',
  spa: '西班牙文',
  fre: '法文',
  fra: '法文',
  ger: '德文',
  deu: '德文',
  ita: '意大利文',
  jpn: '日文',
  rus: '俄文',
  por: '葡萄牙文',
  ara: '阿拉伯文',
  lat: '拉丁文',
  gre: '希腊文',
  pol: '波兰文',
  cze: '捷克文',
  kor: '韩文',
};

export function languageLabel(code?: string): string | undefined {
  if (!code) return undefined;
  return LANGUAGE_LABELS[code.trim().toLowerCase()];
}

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

/**
 * Open Library 的版本记录里有时带 table_of_contents，
 * 拿它来给外部搜索结果补一份真实目录——比「暂无目录」有用得多。
 */
type TocEntry = { title?: string; label?: string } | string;

function normalizeToc(toc: unknown): string[] | undefined {
  if (!Array.isArray(toc) || toc.length === 0) return undefined;
  const lines = (toc as TocEntry[])
    .map((entry) =>
      typeof entry === 'string'
        ? entry
        : [entry.label, entry.title].filter(Boolean).join(' ').trim(),
    )
    .filter((line): line is string => Boolean(line && line.length > 1))
    .slice(0, 18);
  return lines.length >= 3 ? lines : undefined;
}

/** 作品的简介与开头一句：国外书目常常只有这两样能帮你确认「就是这本」 */
async function fetchOpenLibraryWork(workKey?: string): Promise<{
  summary?: string;
  firstLine?: string;
  subjects?: string[];
} | null> {
  if (!workKey || !/^[A-Za-z0-9]+$/.test(workKey)) return null;
  const json = (await getJson(`https://openlibrary.org/works/${workKey}.json`)) as {
    description?: string | { value?: string };
    first_sentence?: string | { value?: string };
    subjects?: string[];
  } | null;
  if (!json) return null;
  const pick = (value?: string | { value?: string }): string | undefined =>
    typeof value === 'string' ? value : value?.value;
  const description = pick(json.description)?.replace(/<[^>]+>/g, '').trim();
  return {
    summary: description ? description.slice(0, 400) : undefined,
    firstLine: pick(json.first_sentence)?.trim().slice(0, 160),
    subjects: json.subjects?.slice(0, 4),
  };
}

/**
 * 目录来源优先级：
 *   1. ISBN 对应的版本记录里的 table_of_contents
 *   2. 该作品任一版本的 table_of_contents（版本记录接口）
 * 都拿不到才返回 undefined，让界面如实说「暂无目录」。
 */
async function fetchOpenLibraryToc(
  isbn?: string,
  workKey?: string,
): Promise<string[] | undefined> {
  const clean = (isbn || '').replace(/[^0-9Xx]/g, '');
  if (clean.length >= 10) {
    const edition = (await getJson(`https://openlibrary.org/isbn/${clean}.json`)) as {
      table_of_contents?: unknown;
    } | null;
    const fromIsbn = normalizeToc(edition?.table_of_contents);
    if (fromIsbn) return fromIsbn;
  }

  if (workKey && /^[A-Za-z0-9]+$/.test(workKey)) {
    const editions = (await getJson(
      `https://openlibrary.org/works/${workKey}/editions.json?limit=8`,
    )) as { entries?: { table_of_contents?: unknown }[] } | null;
    for (const entry of editions?.entries || []) {
      const fromEdition = normalizeToc(entry.table_of_contents);
      if (fromEdition) return fromEdition;
    }
  }

  return undefined;
}

const TOC_LINE =
  /^(第[一二三四五六七八九十百零〇0-9]+[章节篇卷部回讲]|Part\s+[IVXLC0-9]+|Chapter\s+[0-9IVXLC]+|[0-9]{1,2}[.、]\s*\S|前言|序言|序$|导论|引言|楔子|尾声|后记|附录|目录)/;

/** 出版社简介里经常抄着目录，能认出几条就先给用户看几条 */
function tocFromDescription(description?: string): string[] | undefined {
  if (!description) return undefined;
  const lines = description
    .split(/\r?\n|；|;/)
    .map((line) => line.replace(/^[\s·•\-*>]+/, '').trim())
    .filter((line) => line.length > 1 && line.length < 40 && TOC_LINE.test(line));
  return lines.length >= 4 ? lines.slice(0, 16) : undefined;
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
    tocFrom: 'catalog',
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
        language: languageLabel(v.language),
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
        language: languageLabel(doc.language?.[0]),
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

  let hits = dedupe([...localHits, ...google, ...openlibrary]).slice(0, 12);

  // 前几条缺目录的，尽量补一份：先 Open Library 版本记录，再退回简介里的章节行
  const needToc = hits.filter((hit) => !hit.book.toc?.length).slice(0, 4);
  if (needToc.length) {
    const enriched = await Promise.all(
      needToc.map(async (hit) => {
        const workKey = hit.book.key.startsWith('openlibrary:')
          ? hit.book.key.split(':')[1]
          : undefined;
        const fromEdition = await fetchOpenLibraryToc(hit.book.isbn, workKey);

        // 国外书目往往没有 table_of_contents，但有简介和开头一句，一样能帮用户确认
        let enrichedBook = hit.book;
        if (hit.book.source === 'openlibrary' && !hit.book.summary) {
          const work = await fetchOpenLibraryWork(workKey);
          if (work) {
            enrichedBook = {
              ...hit.book,
              summary: work.summary || hit.book.summary,
              firstLine: work.firstLine || hit.book.firstLine,
              categories:
                hit.book.categories?.length || !work.subjects?.length
                  ? hit.book.categories
                  : work.subjects,
            };
          }
        }

        if (fromEdition) {
          return { ...hit, book: { ...enrichedBook, toc: fromEdition, tocFrom: 'openlibrary' as const } };
        }
        const fromDesc = tocFromDescription(enrichedBook.summary);
        if (fromDesc) {
          return { ...hit, book: { ...enrichedBook, toc: fromDesc, tocFrom: 'description' as const } };
        }
        return { ...hit, book: enrichedBook };
      }),
    );
    const byKey = new Map(enriched.map((hit) => [hit.book.key, hit]));
    hits = hits.map((hit) => byKey.get(hit.book.key) || hit);
  }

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
