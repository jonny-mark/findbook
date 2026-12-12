'use client';

import { useState } from 'react';
import type { ShelfBook } from '@/data/books';

/**
 * 铅字封面。
 * 不依赖任何外链图，随卡片宽度等比缩放（容器查询 cqw）。
 * 若某本书配了 coverUrl，优先使用真实封面，加载失败自动回退到铅字版。
 */
export function BookCover({ book, compact = false }: { book: ShelfBook; compact?: boolean }) {
  const [imageFailed, setImageFailed] = useState(false);
  const { palette } = book;
  const showImage = Boolean(book.coverUrl) && !imageFailed;

  return (
    <div
      className="book-3d relative aspect-[2/3] w-full overflow-hidden"
      style={{
        containerType: 'inline-size',
        background: `linear-gradient(155deg, ${palette.bg} 0%, ${palette.bg2} 100%)`,
        color: palette.ink,
      }}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={book.coverUrl}
          alt={`《${book.title}》封面`}
          onError={() => setImageFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0">
          {/* 纸纹与压印 */}
          <div
            className="absolute inset-0 opacity-[0.5] mix-blend-soft-light"
            style={{
              backgroundImage:
                'radial-gradient(circle at 30% 20%, rgba(255,255,255,.22), transparent 55%), radial-gradient(circle at 80% 90%, rgba(0,0,0,.35), transparent 60%)',
            }}
          />
          <DesignLayer book={book} compact={compact} />
          {/* 馆藏码 */}
          <div
            className="absolute bottom-[4.5cqw] left-[7cqw] font-mono tracking-[0.2em] opacity-70"
            style={{ fontSize: 'clamp(6px, 3.4cqw, 11px)' }}
          >
            {book.code}
          </div>
          {book.note ? (
            <div
              className="absolute bottom-[4.5cqw] right-[7cqw] text-right opacity-55"
              style={{ fontSize: 'clamp(5px, 2.9cqw, 9px)', letterSpacing: '0.08em' }}
            >
              {book.note.split(' · ')[0]}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

function DesignLayer({ book, compact }: { book: ShelfBook; compact: boolean }) {
  const { palette, design } = book;
  const foil = palette.foil;
  const title = book.title;
  const titleSize = compact ? 'clamp(12px, 13.5cqw, 26px)' : 'clamp(13px, 12.5cqw, 30px)';

  if (design === 'band') {
    return (
      <div className="absolute inset-0 flex flex-col">
        <div className="flex flex-1 items-start justify-between px-[7cqw] pt-[7cqw]">
          <span
            className="font-mono uppercase tracking-[0.34em] opacity-60"
            style={{ fontSize: 'clamp(5px, 2.6cqw, 9px)' }}
          >
            {book.titleEn || book.category}
          </span>
        </div>
        <div
          className="flex items-center justify-center px-[6cqw] py-[5cqw]"
          style={{
            background: `linear-gradient(180deg, ${foil}, ${shade(foil, -18)})`,
            color: palette.bg2,
          }}
        >
          <span className="font-serif-cn text-center" style={{ fontSize: titleSize, fontWeight: 600, letterSpacing: '0.04em' }}>
            {title}
          </span>
        </div>
        <div className="flex flex-1 items-end justify-between px-[7cqw] pb-[11cqw]">
          <span style={{ fontSize: 'clamp(6px, 3.4cqw, 11px)', opacity: 0.85 }}>{book.author}</span>
          <span className="font-mono opacity-55" style={{ fontSize: 'clamp(5px, 2.6cqw, 9px)' }}>
            {book.year}
          </span>
        </div>
      </div>
    );
  }

  if (design === 'grid') {
    return (
      <div className="absolute inset-0 flex flex-col px-[7.5cqw] pt-[7.5cqw]">
        <div
          className="absolute inset-y-[6cqw] right-[7cqw] w-px opacity-30"
          style={{ background: foil }}
        />
        <div
          className="mb-[3cqw] h-px w-[26cqw]"
          style={{ background: foil, opacity: 0.8 }}
        />
        <div style={{ fontSize: titleSize, fontWeight: 600, lineHeight: 1.28 }} className="font-serif-cn">
          {title.split('、').length > 2 ? (
            <>
              {title.split('、')[0]}、
              <br />
              {title.split('、').slice(1).join('、')}
            </>
          ) : (
            title
          )}
        </div>
        {book.subtitle ? (
          <div className="mt-[2.4cqw] opacity-70" style={{ fontSize: 'clamp(6px, 3.2cqw, 10px)', lineHeight: 1.6 }}>
            {book.subtitle}
          </div>
        ) : null}
        <div
          className="mt-auto mb-[11cqw] h-px w-full opacity-40"
          style={{ background: foil }}
        />
        <div className="absolute left-[7.5cqw] top-[52%] h-[12cqw] w-px" style={{ background: foil, opacity: 0.5 }} />
        <div
          className="absolute bottom-[11cqw] left-[7.5cqw]"
          style={{ fontSize: 'clamp(6px, 3.4cqw, 11px)' }}
        >
          {book.author}
        </div>
      </div>
    );
  }

  if (design === 'type') {
    const first = title[0];
    return (
      <div className="absolute inset-0">
        <div
          className="absolute right-[4cqw] top-[18%] select-none font-serif-cn leading-none"
          style={{ fontSize: 'clamp(60px, 62cqw, 150px)', color: foil, opacity: 0.16, fontWeight: 700 }}
        >
          {first}
        </div>
        <div className="absolute inset-0 flex flex-col px-[8cqw] pt-[10cqw]">
          <span
            className="font-mono uppercase opacity-55"
            style={{ fontSize: 'clamp(5px, 2.6cqw, 9px)', letterSpacing: '0.3em' }}
          >
            {book.titleEn || book.category}
          </span>
          <div className="mt-[4cqw] font-serif-cn" style={{ fontSize: titleSize, fontWeight: 600, lineHeight: 1.25 }}>
            {title}
          </div>
          <div
            className="mt-[3cqw] h-px w-[34cqw]"
            style={{ background: foil, opacity: 0.7 }}
          />
          <div className="mt-auto mb-[11cqw]" style={{ fontSize: 'clamp(6px, 3.4cqw, 11px)', opacity: 0.9 }}>
            {book.author}
          </div>
        </div>
      </div>
    );
  }

  // classic：双细线夹住居中的书名，像老牌文库本
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-[8cqw] text-center">
      <div className="w-[52cqw] opacity-70" style={{ borderTop: `1px solid ${foil}` }} />
      <div className="h-[2.4cqw]" />
      <div
        className="font-mono uppercase opacity-70"
        style={{ fontSize: 'clamp(5px, 2.5cqw, 8.5px)', letterSpacing: '0.34em' }}
      >
        {book.titleEn || book.category}
      </div>
      <div className="h-[3.6cqw]" />
      <div className="font-serif-cn" style={{ fontSize: titleSize, fontWeight: 600, lineHeight: 1.3, letterSpacing: '0.06em' }}>
        {title}
      </div>
      {book.subtitle ? (
        <div className="mt-[3cqw] opacity-75" style={{ fontSize: 'clamp(6px, 3.1cqw, 10px)', lineHeight: 1.6 }}>
          {book.subtitle}
        </div>
      ) : null}
      <div className="h-[3.6cqw]" />
      <div className="w-[52cqw] opacity-70" style={{ borderTop: `1px solid ${foil}` }} />
      <div className="mt-[7cqw] opacity-85" style={{ fontSize: 'clamp(6px, 3.4cqw, 11px)' }}>
        {book.author}
      </div>
    </div>
  );
}

/** 把 hex 调亮/调暗 */
function shade(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amount));
  const b = Math.max(0, Math.min(255, (num & 0x0000ff) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
