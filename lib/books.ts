import { catalog, catalogById, catalogSearch, type CatalogBook } from '@/data/catalog';
import { searchGoogleFeed } from './googleFeed';
import { findTocScan } from './archive';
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
  /** Open Library 版本 OLID，用来批量查「有没有收录目录」以及装帧信息 */
  editionKeys?: string[];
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
 * 一次请求批量取若干版本的详情：
 *   /api/books?bibkeys=OLID:x,OLID:y&jscmd=details
 * 这里面才带 table_of_contents、physical_format、publishers、pagination。
 */
async function fetchEditionDetails(editionKeys: string[]): Promise<{
  toc?: string[];
  physicalFormat?: string;
  publishers?: string[];
  pages?: number;
  language?: string;
}> {
  const keys = editionKeys.slice(0, 12).filter((key) => /^OL\w+M$/.test(key));
  if (!keys.length) return {};

  const bibkeys = keys.map((key) => `OLID:${key}`).join(',');
  const json = (await getJson(
    `https://openlibrary.org/api/books?bibkeys=${encodeURIComponent(bibkeys)}&format=json&jscmd=details`,
  )) as Record<
    string,
    {
      details?: {
        table_of_contents?: unknown;
        physical_format?: string;
        publishers?: string[];
        number_of_pages?: number;
        languages?: { key?: string }[];
      };
    }
  > | null;
  if (!json) return {};

  let toc: string[] | undefined;
  let physicalFormat: string | undefined;
  let publishers: string[] | undefined;
  let pages: number | undefined;
  let language: string | undefined;

  for (const value of Object.values(json)) {
    const details = value?.details;
    if (!details) continue;
    if (!toc) toc = normalizeToc(details.table_of_contents);
    if (!physicalFormat && details.physical_format) physicalFormat = details.physical_format;
    if (!publishers && details.publishers?.length) publishers = details.publishers.slice(0, 3);
    if (!pages && details.number_of_pages) pages = details.number_of_pages;
    if (!language && details.languages?.[0]?.key) {
      language = languageLabel(details.languages[0].key.split('/').pop());
    }
  }

  return { toc, physicalFormat, publishers, pages, language };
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
  edition_key?: string[];
  ia?: string[];
  ebook_access?: string;
  edition_count?: number;
  publish_year?: number[];
  first_sentence?: string[] | string;
}

async function searchOpenLibrary(query: string): Promise<SearchHit[]> {
  const fields =
    'key,title,subtitle,author_name,first_publish_year,publisher,isbn,number_of_pages_median,' +
    'subject,cover_i,language,edition_key,ia,ebook_access,edition_count,publish_year,first_sentence';
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=8&fields=${fields}`;
  const json = (await getJson(url)) as { docs?: OpenLibraryDoc[] } | null;
  if (!json?.docs?.length) return [];

  return json.docs
    .map((doc, index) => {
      if (!doc.title) return null;
      const cover = doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg` : undefined;
      const rawFirst = Array.isArray(doc.first_sentence) ? doc.first_sentence[0] : doc.first_sentence;
      const years = (doc.publish_year || [])
        .slice()
        .sort((a, b) => a - b)
        .slice(0, 8)
        .map(String);
      const book: BookMeta = {
        key: `openlibrary:${(doc.key || '').replace('/works/', '') || index}`,
        title: doc.title,
        subtitle: doc.subtitle,
        authors: doc.author_name?.slice(0, 3) || ['佚名'],
        publisher: doc.publisher?.[0],
        publishers: doc.publisher?.slice(0, 3),
        year: doc.first_publish_year ? String(doc.first_publish_year) : undefined,
        isbn: doc.isbn?.[0],
        pages: doc.number_of_pages_median,
        language: languageLabel(doc.language?.[0]),
        categories: doc.subject?.slice(0, 3) || [],
        coverUrl: cover,
        source: 'openlibrary',
        sourceUrl: doc.key ? `https://openlibrary.org${doc.key}` : undefined,
        firstLine: rawFirst ? String(rawFirst).trim().slice(0, 140) : undefined,
        editionCount: doc.edition_count,
        publishYears: years.length ? years : undefined,
        ebookAccess: (doc.ebook_access as BookMeta['ebookAccess']) || undefined,
        iaIds: doc.ia?.slice(0, 3),
      };
      const hit: SearchHit = {
        book,
        confidence: Math.max(30, 84 - index * 6),
        providerLabel: 'Open Library',
        editionKeys: doc.edition_key?.slice(0, 12),
      };
      return hit;
    })
    .filter((hit): hit is SearchHit => Boolean(hit));
}

/** 各家轮流取一条：保证带版本/扫描件的来源不会全被某个来源挤掉 */
function interleave<T>(lists: T[][]): T[] {
  const out: T[] = [];
  const max = Math.max(0, ...lists.map((list) => list.length));
  for (let i = 0; i < max; i += 1) {
    for (const list of lists) {
      if (list[i]) out.push(list[i]);
    }
  }
  return out;
}

const normalizeText = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'with', 'by', 'at', 'from',
  'de', 'la', 'le', 'el', 'los', 'las', 'der', 'die', 'das', 'und',
]);

function queryTokens(query: string): string[] {
  return normalizeText(query)
    .split(' ')
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

/**
 * 相关度：先看标题是不是「就是这本」，再看这个来源手里有没有证据。
 * 光是「包含关键词」不够——「Pride and Prejudice and Zombies」也包含，
 * 所以要给标题里多出来的词扣分。
 */
function relevanceScore(hit: SearchHit, query: string): number {
  const q = normalizeText(query);
  const tokens = queryTokens(query);
  const title = normalizeText(`${hit.book.title} ${hit.book.subtitle || ''}`);
  const authors = normalizeText((hit.book.authors || []).join(' '));

  let titleScore = 0;
  if (title === q) titleScore = 1;
  else if (title.startsWith(q)) titleScore = 0.88;
  else if (title.includes(q)) titleScore = 0.72;
  else {
    const matched = tokens.filter((token) => title.includes(token)).length;
    titleScore = Math.min(0.66, (matched / Math.max(1, tokens.length)) * 0.66);
  }

  // 标题里多出来的实词越多，越可能是改编本 / 同名书 / 番外
  const titleWords = title.split(' ').filter(Boolean).length;
  const matchedWords = tokens.filter((token) => title.includes(token)).length;
  const extra = Math.max(0, titleWords - matchedWords - 1);
  titleScore -= Math.min(0.2, extra * 0.035);

  const byAuthor = tokens.some((token) => authors.includes(token)) ? 0.1 : 0;

  const evidence =
    (hit.book.tocScan ? 0.16 : 0) +
    (hit.book.toc?.length ? 0.1 : 0) +
    (hit.book.coverUrl ? 0.04 : 0) +
    (hit.book.isbn ? 0.02 : 0);

  return Math.max(0, titleScore) * 0.62 + byAuthor + evidence + (hit.confidence / 100) * 0.16;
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

  const [googleJson, openlibrary] = await Promise.all([searchGoogle(q), searchOpenLibrary(q)]);

  // 新版 JSON 接口在共享出口 IP 上经常 429，这时改用旧版 GData feed 兜底
  const googleFeed = googleJson.length
    ? []
    : (await searchGoogleFeed(q)).map(
        (book, index) =>
          ({
            book,
            confidence: Math.max(40, 78 - index * 6),
            providerLabel: 'Google Books',
          }) satisfies SearchHit,
      );

  let hits = dedupe(interleave([localHits, googleJson, googleFeed, openlibrary])).slice(0, 12);

  // 前几条缺目录的，按顺序尽量补：
  //   版本批量详情（最靠谱） → 维基/简介里的章节行
  const needToc = hits.filter((hit) => !hit.book.toc?.length).slice(0, 6);
  if (needToc.length) {
    const enriched = await Promise.all(
      needToc.map(async (hit) => {
        let book: BookMeta = hit.book;

        // 1) Open Library 版本批量详情：目录 + 装帧 + 出版社 + 页数 + 语言
        if (hit.editionKeys?.length) {
          const details = await fetchEditionDetails(hit.editionKeys);
          book = {
            ...book,
            toc: details.toc || book.toc,
            tocFrom: details.toc ? ('openlibrary' as const) : book.tocFrom,
            physicalFormat: details.physicalFormat || book.physicalFormat,
            publishers: book.publishers || details.publishers,
            pages: book.pages || details.pages,
            language: book.language || details.language,
          };
        }

        // 2) 作品简介 / 版本记录里的首句，顺手补齐
        if (book.source === 'openlibrary' && (!book.summary || !book.firstLine)) {
          const workKey = book.key.startsWith('openlibrary:') ? book.key.split(':')[1] : undefined;
          const work = await fetchOpenLibraryWork(workKey);
          if (work) {
            book = {
              ...book,
              summary: book.summary || work.summary,
              firstLine: book.firstLine || work.firstLine,
              categories: book.categories?.length ? book.categories : work.subjects || [],
            };
          }
        }

        if (book.toc?.length) return { ...hit, book };

        // 3) 简介里的章节行（中文书描述常常就是「第一章…第二章…」）
        const fromDesc = tocFromDescription(book.summary);
        if (fromDesc) {
          return { ...hit, book: { ...book, toc: fromDesc, tocFrom: 'description' as const } };
        }

        return { ...hit, book };
      }),
    );
    const byKey = new Map(enriched.map((hit) => [hit.book.key, hit]));
    hits = hits.map((hit) => byKey.get(hit.book.key) || hit);
  }

  // 有 Internet Archive 扫描件的，去把「原书目录页」找出来（只找前两条，控制耗时）
  const scanTargets = hits.filter((hit) => hit.book.iaIds?.length).slice(0, 4);
  if (scanTargets.length) {
    const withScan = await Promise.all(
      scanTargets.map(async (hit) => {
        const scan = await findTocScan(hit.book.iaIds?.[0]);
        return scan ? { ...hit, book: { ...hit.book, tocScan: scan } } : hit;
      }),
    );
    const byKey = new Map(withScan.map((hit) => [hit.book.key, hit]));
    hits = hits.map((hit) => byKey.get(hit.book.key) || hit);
  }

  // 最后按「标题相关度 + 手上有多少证据」排一遍，避免不相关的高置信结果霸占前排
  hits = hits
    .map((hit) => ({ hit, score: relevanceScore(hit, q) }))
    .sort((a, b) => b.score - a.score)
    .map((item) => item.hit);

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
