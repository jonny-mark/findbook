'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookCover } from './BookCover';
import { ArrowRight, Loupe } from './Icons';
import type { BookMeta } from '@/lib/types';

interface Hit {
  book: BookMeta;
  confidence: number;
  providerLabel: string;
  ref: string;
}

const EXAMPLES = ['佩德罗·巴拉莫', '9787544706377', '几何原本 欧几里得', '杜伊诺哀歌'];

const TOC_SOURCE_LABEL: Record<string, string> = {
  catalog: '馆藏样例编排',
  openlibrary: 'Open Library 版本记录',
  description: '出版社简介摘录',
};

export function SearchClient() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openToc, setOpenToc] = useState<string | null>(null);
  const [history, setHistory] = useState<{ q: string; at: string }[]>([]);

  useEffect(() => {
    fetch('/api/history')
      .then((res) => res.json())
      .then((data: { queries?: { q: string; at: string }[] }) => setHistory(data.queries || []))
      .catch(() => {
        /* 历史读不到不影响搜索 */
      });
  }, []);

  const run = async (value: string) => {
    const q = value.trim();
    if (q.length < 2) {
      setError('至少给我两个字符的线索');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ q }),
      });
      const data = (await res.json()) as { hits?: Hit[]; error?: string };
      if (!res.ok) throw new Error(data.error || '搜索失败');
      setHits(data.hits || []);
      setHistory((prev) =>
        [{ q, at: new Date().toISOString() }, ...prev.filter((item) => item.q !== q)].slice(0, 12),
      );
    } catch (err) {
      setError((err as Error).message);
      setHits(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run(query);
        }}
        className="catalog rounded-sm px-6 pb-7 pt-8 md:px-8"
      >
        <div className="field-key">Step 01 · 初步搜索（免费）</div>
        <h2 className="mt-2.5 font-serif-cn text-[19px] font-semibold tracking-[0.06em] text-ink">
          这本书长什么样？
        </h2>
        <p className="mt-2.5 text-[12.5px] leading-[1.9] text-ink-mute">
          书名、ISBN、作者、出版社，或者只是一句记忆里的描述。模糊一点也能搜。
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            className="field flex-1 !py-3.5 !text-[14px]"
            placeholder="例如：佩德罗·巴拉莫 ／ 9787544706377 ／ 「蓝色封面，日本作者」"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={120}
            autoFocus
          />
          <button type="submit" disabled={busy} className="btn btn-primary !px-7">
            {busy ? (
              '猎户在翻目录…'
            ) : (
              <>
                <Loupe className="h-4 w-4" />
                初步搜索
              </>
            )}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="field-key">试试</span>
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => {
                setQuery(example);
                void run(example);
              }}
              className="rounded-full border border-line px-3 py-1 text-[11.5px] text-ink-mute transition-colors hover:border-brass/50 hover:text-brass-dark"
            >
              {example}
            </button>
          ))}
        </div>

        {history.length ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line/70 pt-4">
            <span className="field-key">最近搜过</span>
            {history.slice(0, 6).map((item) => (
              <button
                key={`${item.q}-${item.at}`}
                type="button"
                onClick={() => {
                  setQuery(item.q);
                  void run(item.q);
                }}
                className="rounded-full border border-line/80 bg-paper-soft/50 px-3 py-1 text-[11.5px] text-ink-mute transition-colors hover:border-brass/50 hover:text-brass-dark"
              >
                {item.q}
              </button>
            ))}
          </div>
        ) : null}

        {error ? <p className="mt-4 text-[12.5px] text-wine">{error}</p> : null}
      </form>

      {hits !== null ? (
        <div className="mt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-serif-cn text-[16px] font-semibold tracking-[0.06em] text-ink">
              {hits.length ? `找到 ${hits.length} 条可能的线索` : '这一次什么都没搜到'}
            </h3>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
              step 01 / 03
            </span>
          </div>
          {hits.length ? (
            <p className="mt-2 text-[11.5px] leading-[1.85] text-ink-faint">
              核对要点：作者、出版社、出版年、ISBN，以及目录里有没有你记得的那一章。
            </p>
          ) : null}

          {hits.length === 0 ? (
            <div className="mt-4 rounded-sm border border-dashed border-line-strong/70 bg-paper-soft/40 px-6 py-8">
              <p className="text-[13px] leading-[1.95] text-ink-mute">
                换成书名、作者或 ISBN 再试一次；也可以把线索拆开搜（先搜书名，再搜作者）。
                如果还是搜不到，可以在
                <a
                  href="/#留言"
                  className="mx-1 text-brass-dark underline decoration-brass/40 underline-offset-4"
                >
                  馆内留言
                </a>
                拿更模糊的线索问猎户。
              </p>
            </div>
          ) : null}

          <div className="mt-5 space-y-4">
            {hits.map((hit) => {
              const book = hit.book;
              const tocOpen = openToc === book.key;
              const toc = book.toc || [];
              const shown = tocOpen ? toc : toc.slice(0, 4);

              return (
                <article
                  key={`${book.key}-${hit.providerLabel}`}
                  className="catalog lift rounded-sm px-5 pb-5 pt-6 md:px-6"
                >
                  <div className="flex gap-5">
                    <div className="w-[76px] shrink-0 sm:w-[92px]">
                      <BookCover book={book} compact />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <span className="pill border-line bg-paper-deep/40 text-[10.5px] text-ink-mute">
                          {hit.providerLabel}
                        </span>
                        <span className="font-mono text-[10px] tracking-[0.14em] text-ink-faint">
                          匹配度 {hit.confidence}
                        </span>
                        {book.language ? (
                          <span className="font-mono text-[10px] tracking-[0.1em] text-ink-faint">
                            {book.language}
                          </span>
                        ) : null}
                      </div>

                      <h4 className="mt-2 font-serif-cn text-[16.5px] font-semibold leading-snug text-ink">
                        {book.title}
                        {book.subtitle ? (
                          <span className="ml-1 text-[12.5px] font-normal text-ink-mute">
                            {book.subtitle}
                          </span>
                        ) : null}
                      </h4>
                      <div className="mt-1.5 text-[12.5px] text-ink-mute">
                        {(book.authors || []).join(' · ') || '佚名'}
                      </div>

                      <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[11.5px] text-ink-mute">
                        <div className="flex gap-1.5">
                          <dt className="text-ink-faint">出版社</dt>
                          <dd>{book.publisher || '—'}</dd>
                        </div>
                        <div className="flex gap-1.5">
                          <dt className="text-ink-faint">出版年</dt>
                          <dd>{book.year || '—'}</dd>
                        </div>
                        <div className="flex gap-1.5">
                          <dt className="text-ink-faint">ISBN</dt>
                          <dd className="font-mono">{book.isbn || '—'}</dd>
                        </div>
                        {book.pages ? (
                          <div className="flex gap-1.5">
                            <dt className="text-ink-faint">页数</dt>
                            <dd>{book.pages}</dd>
                          </div>
                        ) : null}
                        {book.categories?.length ? (
                          <div className="flex gap-1.5">
                            <dt className="text-ink-faint">分类</dt>
                            <dd>{book.categories.join(' / ')}</dd>
                          </div>
                        ) : null}
                      </dl>

                      {book.summary ? (
                        <p className="mt-3 text-[12px] leading-[1.85] text-ink-mute">
                          {book.summary.length > 160 ? `${book.summary.slice(0, 160)}…` : book.summary}
                        </p>
                      ) : null}

                      {book.firstLine ? (
                        <p className="mt-2 border-l-2 border-brass/30 pl-3 text-[11.5px] leading-[1.85] text-ink-mute">
                          <span className="field-key mr-2">开头一句</span>
                          「{book.firstLine}」
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {/* 目录：默认就摊开前四条，方便当场核对 */}
                  {toc.length ? (
                    <div className="mt-4 border-t border-line/70 pt-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="field-key">
                          目录预览
                          <span className="ml-2 normal-case tracking-[0.06em] text-ink-faint">
                            {TOC_SOURCE_LABEL[book.tocFrom || 'catalog'] || ''}
                          </span>
                        </span>
                        {toc.length > 4 ? (
                          <button
                            type="button"
                            onClick={() => setOpenToc(tocOpen ? null : book.key)}
                            className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint transition-colors hover:text-brass-dark"
                          >
                            {tocOpen ? '收起目录' : `展开全部 ${toc.length} 条`}
                          </button>
                        ) : null}
                      </div>
                      <ol className="mt-2.5 grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
                        {shown.map((line, lineIndex) => (
                          <li
                            key={`${line}-${lineIndex}`}
                            className="flex gap-2.5 text-[11.5px] leading-[1.8] text-ink-soft"
                          >
                            <span className="font-mono text-[9.5px] text-brass">
                              {String(lineIndex + 1).padStart(2, '0')}
                            </span>
                            {line}
                          </li>
                        ))}
                      </ol>
                      {!tocOpen && toc.length > 4 ? (
                        <p className="mt-1.5 text-[11px] text-ink-faint">
                          还有 {toc.length - 4} 条，点「展开全部」看完再核对。
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <p className="mt-4 border-t border-line/70 pt-3.5 text-[11.5px] leading-[1.85] text-ink-faint">
                      这条记录没有公开目录。可以用作者、出版社、出版年、ISBN 和开头一句来核对；
                      打赏后猎户会按这个版本再核一遍，确认无误才交付。
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => router.push(`/tip?ref=${encodeURIComponent(hit.ref)}`)}
                      className="btn btn-primary !px-5 !py-2.5 !text-[12.5px]"
                    >
                      就是这本，去打赏
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    {book.sourceUrl ? (
                      <a
                        href={book.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-faint underline decoration-line underline-offset-4 transition-colors hover:text-brass-dark"
                      >
                        {hit.providerLabel} 原始记录 ↗
                      </a>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
