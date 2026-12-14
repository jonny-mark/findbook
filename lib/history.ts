import { getDocStore } from './docstore';

/**
 * 每个浏览器身份最近搜过什么。
 * 只存查询词与时间，不存结果、不存设备信息；换浏览器就断了。
 */
const NS = 'reader-history';
const MAX = 12;

export interface SearchHistoryEntry {
  q: string;
  at: string;
}

interface HistoryDoc {
  queries: SearchHistoryEntry[];
}

export async function recordSearch(userId: string, query: string): Promise<void> {
  const q = query.trim().slice(0, 80);
  if (!userId || q.length < 2) return;
  try {
    const store = getDocStore();
    const existing = await store.get<HistoryDoc>(NS, userId);
    const queries = (existing?.queries || []).filter((item) => item.q !== q);
    queries.unshift({ q, at: new Date().toISOString() });
    await store.put<HistoryDoc>(NS, userId, { queries: queries.slice(0, MAX) });
  } catch (error) {
    console.warn('[history] 记录搜索历史失败', error);
  }
}

export async function getSearchHistory(userId: string): Promise<SearchHistoryEntry[]> {
  if (!userId) return [];
  try {
    const doc = await getDocStore().get<HistoryDoc>(NS, userId);
    return (doc?.queries || []).slice(0, MAX);
  } catch {
    return [];
  }
}
