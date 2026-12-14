/**
 * Internet Archive：把「原书目录页」真的找出来。
 *
 * 做法：先在压缩包里定位目录页（不下载整本，只查全文索引），
 * 拿到页码后拼一个单页图片地址——那就是这版书真正的目录页扫描件。
 * 只对 IA 已收录的书有效；搜不到就返回 null，交给版式示意图兜底。
 */

const META_TIMEOUT = 6000;
const INSIDE_TIMEOUT = 8000;
const CACHE_TTL = 60 * 60 * 1000;

const cache = new Map<string, { at: number; value: TocScan | null }>();
const TOC_QUERIES = ['Contents', 'CONTENTS', 'Table of Contents', '目录', '目錄'];

export interface TocScan {
  id: string;
  page: number;
  imageUrl: string;
  readerUrl: string;
}

async function getJson(url: string, timeout: number): Promise<unknown | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(timeout),
      headers: { accept: 'application/json', 'user-agent': 'lamp-and-shelf/1.0' },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as unknown;
  } catch {
    return null;
  }
}

interface InsideMatch {
  text?: string;
  par?: { page?: number }[];
}

async function metadataOf(id: string): Promise<{ server: string; dir: string } | null> {
  const json = (await getJson(`https://archive.org/metadata/${encodeURIComponent(id)}`, META_TIMEOUT)) as {
    server?: string;
    dir?: string;
  } | null;
  if (!json?.server || !json?.dir) return null;
  return { server: json.server, dir: json.dir };
}

/** 在全文索引里找「目录 / Contents」出现在哪一页 */
async function locateTocPage(
  id: string,
  server: string,
  dir: string,
): Promise<number | null> {
  for (const query of TOC_QUERIES) {
    const url =
      `https://${server}/fulltext/inside.php?item_id=${encodeURIComponent(id)}` +
      `&doc=${encodeURIComponent(id)}&path=${encodeURIComponent(dir)}` +
      `&q=${encodeURIComponent(query)}`;
    const json = (await getJson(url, INSIDE_TIMEOUT)) as { matches?: InsideMatch[] } | null;
    const matches = json?.matches;
    if (!Array.isArray(matches) || !matches.length) continue;

    for (const match of matches) {
      const page = match.par?.[0]?.page;
      const text = (match.text || '').replace(/<\/?IA_FTS_MATCH>/g, '').trim();
      // 只认「像个标题」的命中：太长的多半是正文里顺嘴提了一句
      if (typeof page === 'number' && page > 3 && text.length <= 40) {
        // 全文索引里的 page 是从 1 数起的，BookReader 的 n 是从 0 数起的叶序
        return Math.max(0, page - 1);
      }
    }
  }
  return null;
}

export async function findTocScan(id?: string): Promise<TocScan | null> {
  if (!id || !/^[\w.-]+$/.test(id)) return null;

  const cached = cache.get(id);
  if (cached && Date.now() - cached.at < CACHE_TTL) return cached.value;

  let value: TocScan | null = null;
  const meta = await metadataOf(id);
  if (meta) {
    const leaf = await locateTocPage(id, meta.server, meta.dir);
    if (leaf !== null) {
      const base = `https://archive.org/download/${encodeURIComponent(id)}/page/n`;
      value = {
        id,
        page: leaf,
        imageUrl: `${base}${leaf}_w1000.jpg`,
        readerUrl: `https://archive.org/details/${encodeURIComponent(id)}/page/n${leaf}/mode/2up`,
      };
    }
  }

  cache.set(id, { at: Date.now(), value });
  return value;
}
