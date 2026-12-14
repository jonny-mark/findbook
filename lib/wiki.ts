/**
 * 从维基百科条目里取「章节 / 目录」列表。
 *
 * 为什么是维基：很多书的公开数据里没有 table_of_contents，
 * 但条目里常常有一节叫「目录 / 章节 / Contents / Chapters」，
 * 逐条列着全书结构——这正是读者用来核对版本的东西。
 *
 * 只取事实性的章节名（事实不受著作权保护），并标明来源、链回条目。
 */

const TIMEOUT_MS = 4200;
const CACHE_TTL = 30 * 60 * 1000;
const HEADINGS = /^(目录|章节目录|章节|内容|内容目录|全书结构|结构|Contents|Table of contents|Chapters|Structure)$/i;

const cache = new Map<string, { at: number; value: WikiChapters | null }>();

export interface WikiChapters {
  lines: string[];
  url: string;
  pageTitle: string;
  lang: string;
}

async function getJson(url: string): Promise<unknown | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { accept: 'application/json', 'user-agent': 'lamp-and-shelf/1.0 (find-book helper)' },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as unknown;
  } catch {
    return null;
  }
}

function cleanWikiLine(raw: string): string {
  let text = raw
    .replace(/<ref[^>]*>.*?<\/ref>/g, '')
    .replace(/<ref[^>]*\/>/g, '')
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/'''?/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/^[\s*#:;\-•·]+/, '')
    .replace(/\s+/g, ' ')
    .trim();
  // 去掉「第X章：」之后仍然太长的那种（多半是正文段落混进来了）
  return text;
}

function extractSection(wikitext: string): string[] | null {
  const lines = wikitext.split('\n');
  let level = 0;
  let collecting = false;
  const out: string[] = [];

  for (const line of lines) {
    const heading = line.match(/^(={2,6})\s*(.+?)\s*\1\s*$/);
    if (heading) {
      const depth = heading[1].length;
      const title = cleanWikiLine(heading[2]);
      if (collecting && depth <= level) break; // 到了同级/更高级标题，本节结束
      if (!collecting && HEADINGS.test(title)) {
        collecting = true;
        level = depth;
      }
      continue;
    }
    if (!collecting) continue;

    const bullet = /^\s*[*#]\s*(.+)$/.exec(line);
    if (bullet) {
      const text = cleanWikiLine(bullet[1]);
      if (text.length >= 2 && text.length <= 60) out.push(text);
      if (out.length >= 24) break;
    }
  }

  return out.length >= 3 ? out.slice(0, 24) : null;
}

async function searchPage(lang: string, query: string): Promise<{ title: string; url: string } | null> {
  const url =
    `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&format=json` +
    `&srlimit=3&srsearch=${encodeURIComponent(query)}&origin=*`;
  const json = (await getJson(url)) as {
    query?: { search?: { title?: string }[] };
  } | null;
  const title = json?.query?.search?.[0]?.title;
  if (!title) return null;
  return { title, url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}` };
}

async function wikitextOf(lang: string, title: string): Promise<string | null> {
  const url =
    `https://${lang}.wikipedia.org/w/api.php?action=parse&format=json&formatversion=2` +
    `&prop=wikitext&redirects=1&page=${encodeURIComponent(title)}`;
  const json = (await getJson(url)) as {
    parse?: { wikitext?: string; title?: string };
  } | null;
  return json?.parse?.wikitext || null;
}

async function tryLang(lang: string, query: string): Promise<WikiChapters | null> {
  const page = await searchPage(lang, query);
  if (!page) return null;
  const wikitext = await wikitextOf(lang, page.title);
  if (!wikitext) return null;
  const lines = extractSection(wikitext);
  if (!lines) return null;
  return { lines, url: page.url, pageTitle: page.title, lang };
}

/**
 * 先按「书名 作者」在中文维基找，找不到再试英文维基。
 * 两次搜索 + 两次取内容，最多四次请求；结果缓存半小时。
 */
export async function fetchWikiChapters(
  title: string,
  author?: string,
): Promise<WikiChapters | null> {
  const query = [title, author].filter(Boolean).join(' ').trim();
  if (query.length < 2) return null;

  const cached = cache.get(query);
  if (cached && Date.now() - cached.at < CACHE_TTL) return cached.value;

  const isAscii = /^[\x20-\x7E]+$/.test(title);
  const order = isAscii ? ['en', 'zh'] : ['zh', 'en'];

  let result: WikiChapters | null = null;
  for (const lang of order) {
    result = await tryLang(lang, query);
    if (result) break;
  }

  cache.set(query, { at: Date.now(), value: result });
  return result;
}
