import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookCover } from '@/components/BookCover';
import { TipClient } from '@/components/TipClient';
import { ArrowRight, Lamp } from '@/components/Icons';
import { decodeBookRef } from '@/lib/ref';
import { metaFromKey } from '@/lib/books';

export const metadata: Metadata = {
  title: '确认书目 · 打赏放猎',
  robots: { index: false, follow: false },
};

export default function TipPage({ searchParams }: { searchParams: { ref?: string } }) {
  const refToken = searchParams.ref || '';
  const refBook = decodeBookRef(refToken);
  if (!refBook) notFound();

  // ref 为了 URL 长度截断过目录；能按 key 取到完整馆藏记录就用完整的
  const book = refBook.source === 'catalog' ? metaFromKey(refBook.key) || refBook : refBook;

  return (
    <div className="shell pb-24 pt-12 md:pt-16">
      <div className="flex items-center gap-4">
        <span className="kicker">Confirm & tip · 确认书目</span>
        <span className="h-px w-10 bg-line-strong" aria-hidden="true" />
        <Lamp className="h-4 w-4 text-brass/70" />
      </div>

      <div className="mt-8 grid gap-7 lg:grid-cols-[132px_1fr] lg:items-start">
        <div className="w-[112px] lg:w-[132px]">
          <BookCover book={book} />
        </div>
        <div>
          <h1 className="display text-[clamp(1.7rem,1.3rem+1.6vw,2.4rem)] text-ink">
            {book.title}
            {book.subtitle ? (
              <span className="ml-2 text-[0.55em] font-normal text-ink-mute">{book.subtitle}</span>
            ) : null}
          </h1>
          <p className="mt-2 text-[14px] text-ink-soft">{(book.authors || []).join(' · ') || '佚名'}</p>
          <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-ink-mute">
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
            {book.language ? (
              <div className="flex gap-1.5">
                <dt className="text-ink-faint">语言</dt>
                <dd>{book.language}</dd>
              </div>
            ) : null}
          </dl>

          {book.toc?.length ? (
            <details
              open
              className="mt-5 rounded-sm border border-line bg-paper-soft/40 px-4 py-3"
            >
              <summary className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.2em] text-ink-mute">
                目录预览 · {book.toc.length} 条
                <span className="ml-2 normal-case tracking-[0.06em] text-ink-faint">
                  {book.tocFrom === 'openlibrary'
                    ? '（Open Library 版本记录）'
                    : book.tocFrom === 'description'
                      ? '（出版社简介摘录）'
                      : '（馆藏样例编排）'}
                </span>
              </summary>
              <ol className="mt-3 grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
                {book.toc.map((line, index) => (
                  <li key={line} className="flex gap-2.5 text-[12px] leading-[1.8] text-ink-soft">
                    <span className="font-mono text-[10px] text-brass">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {line}
                  </li>
                ))}
              </ol>
            </details>
          ) : null}

          {book.firstLine ? (
            <p className="mt-4 border-l-2 border-brass/30 pl-3 text-[12.5px] leading-[1.9] text-ink-mute">
              <span className="field-key mr-2">开头一句</span>
              「{book.firstLine}」
            </p>
          ) : null}

          <p className="mt-4 text-[12px] leading-[1.9] text-ink-faint">
            看完目录再确认：目录对不上，多半是版本不同。如果不是这本，回去
            <Link href="/search" className="mx-1 text-brass-dark underline decoration-brass/40 underline-offset-4">
              重新搜一次
            </Link>
            。
          </p>
        </div>
      </div>

      <div className="mt-12 border-t border-paper-edge/80 pt-12">
        <TipClient book={book} refToken={refToken} />
      </div>

      <div className="mt-16 flex flex-wrap items-center justify-between gap-5 border-t border-paper-edge/80 pt-7">
        <p className="max-w-[34rem] text-[12px] leading-[1.9] text-ink-mute">
          打赏之前想再想想？可以回到
          <Link href="/" className="mx-1 text-brass-dark underline decoration-brass/40 underline-offset-4">
            书阁首页
          </Link>
          看看常见问题，或者在馆内留言问一句。
        </p>
        <Link href="/search" className="btn btn-ghost !py-3">
          换个线索重搜
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
