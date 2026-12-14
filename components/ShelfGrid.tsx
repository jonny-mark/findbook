'use client';

import { useMemo, useState } from 'react';
import { BookCover } from './BookCover';
import { Reveal } from './Reveal';
import type { BookMeta } from '@/lib/types';

/**
 * 书架：先把「这间屋子里书很多」这件事摆出来，
 * 再补一句——你想找的那本通常不在这张列表里。
 */
export function ShelfGrid({
  books,
  categories,
}: {
  books: BookMeta[];
  categories: string[];
}) {
  const [active, setActive] = useState('全部');

  const visible = useMemo(() => {
    if (active === '全部') return books;
    return books.filter((book) => (book.categories || []).includes(active));
  }, [active, books]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((category) => {
          const isActive = category === active;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActive(category)}
              className={`rounded-full border px-4 py-[7px] text-[12.5px] tracking-[0.1em] transition-all duration-300 ${
                isActive
                  ? 'border-brass/60 bg-brass/10 text-brass-dark'
                  : 'border-line bg-paper-soft/40 text-ink-mute hover:border-line-strong hover:text-ink-soft'
              }`}
            >
              {category}
            </button>
          );
        })}
        <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.24em] text-ink-faint">
          {visible.length} / {books.length} on this shelf
        </span>
      </div>

      <div className="mt-9 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {visible.map((book, index) => (
          <Reveal key={book.key} delay={Math.min(index, 8) * 40}>
            <article className="book-card group">
              <BookCover book={book} />
              <div className="mt-4">
                <h3 className="font-serif-cn text-[14px] font-semibold leading-snug tracking-[0.02em] text-ink">
                  {book.title}
                </h3>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-mute">
                  {(book.authors || []).join(' · ') || '佚名'}
                </p>
                <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-ink-faint">
                  {(book.categories || [])[0] || '馆藏'} {book.year ? `· ${book.year}` : ''}
                </p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <div className="mt-12 flex items-start gap-3 border-t border-paper-edge/70 pt-7">
        <span className="mt-[3px] font-mono text-[10px] tracking-[0.2em] text-brass">※</span>
        <p className="text-[13px] leading-[1.95] text-ink-mute">
          以上只是书架上随手抽出来的几本，用来说明这间屋子大概的样子。
          <span className="text-ink-soft">你想找的那本通常不在这张列表里</span>
          ——它可能在别的版本、别的语种，或者某个你只记得封面的角落。把线索交给猎户就可以。
        </p>
      </div>
    </div>
  );
}
