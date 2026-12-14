'use client';

import { useState } from 'react';
import type { BookMeta } from '@/lib/types';

const FALLBACKS = [
  { bg: '#1F3B38', bg2: '#122323', ink: '#EFE6D2', foil: '#C9A45C' },
  { bg: '#6E2C28', bg2: '#3F1715', ink: '#F4E7CE', foil: '#D7B276' },
  { bg: '#22395C', bg2: '#12203A', ink: '#E7ECF4', foil: '#9CB4D3' },
  { bg: '#8A6B2E', bg2: '#5C451A', ink: '#F6ECD3', foil: '#E0C084' },
  { bg: '#4B3448', bg2: '#2B1C29', ink: '#F0E4EC', foil: '#C39AB3' },
  { bg: '#3A4A36', bg2: '#22301F', ink: '#ECE6D4', foil: '#B7A472' },
  { bg: '#7C4A39', bg2: '#4E2A20', ink: '#F3E6D2', foil: '#CFA96F' },
  { bg: '#D3CCBC', bg2: '#B9B1A0', ink: '#231F19', foil: '#8C7A5C' },
];

function hashOf(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) % 100000;
  return h;
}

export function paletteFor(book: Pick<BookMeta, 'title' | 'palette' | 'design'>) {
  if (book.palette) return book.palette;
  return FALLBACKS[hashOf(book.title) % FALLBACKS.length];
}

export function designFor(book: Pick<BookMeta, 'title' | 'design'>) {
  if (book.design) return book.design;
  const kinds = ['classic', 'band', 'grid', 'type'] as const;
  return kinds[hashOf(book.title) % kinds.length];
}

/**
 * 铅字封面：没有外链封面图时，用排版而不是占位图来撑住颜值。
 * 有 coverUrl（Google Books / Open Library 封面）时优先用真实封面，失败自动回退。
 */
export function BookCover({
  book,
  compact = false,
  code,
}: {
  book: BookMeta;
  compact?: boolean;
  code?: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const palette = paletteFor(book);
  const design = designFor(book);
  const showImage = Boolean(book.coverUrl) && !imageFailed;
  const title = book.title;
  const author = book.authors?.[0] || '';
  const titleEn = (book.categories?.[0] || '').toUpperCase();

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
          alt={`《${title}》封面`}
          onError={() => setImageFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="absolute inset-0">
          <div
            className="absolute inset-0 opacity-50 mix-blend-soft-light"
            style={{
              backgroundImage:
                'radial-gradient(circle at 30% 20%, rgba(255,255,255,.22), transparent 55%), radial-gradient(circle at 80% 90%, rgba(0,0,0,.35), transparent 60%)',
            }}
          />
          <DesignLayer
            title={title}
            subtitle={book.subtitle}
            author={author}
            titleEn={titleEn}
            palette={palette}
            design={design}
            compact={compact}
          />
          {code ? (
            <div
              className="absolute bottom-[4.5cqw] left-[7cqw] font-mono tracking-[0.2em] opacity-70"
              style={{ fontSize: 'clamp(6px, 3.4cqw, 11px)' }}
            >
              {code}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

function DesignLayer({
  title,
  subtitle,
  author,
  titleEn,
  palette,
  design,
  compact,
}: {
  title: string;
  subtitle?: string;
  author: string;
  titleEn: string;
  palette: { bg: string; bg2: string; ink: string; foil: string };
  design: 'classic' | 'band' | 'grid' | 'type';
  compact: boolean;
}) {
  const foil = palette.foil;
  const titleSize = compact ? 'clamp(11px, 12.5cqw, 24px)' : 'clamp(12px, 12cqw, 28px)';
  const small = 'clamp(5.5px, 3cqw, 10px)';

  if (design === 'band') {
    return (
      <div className="absolute inset-0 flex flex-col">
        <div className="flex flex-1 items-start px-[7cqw] pt-[7cqw]">
          <span className="font-mono uppercase tracking-[0.3em] opacity-60" style={{ fontSize: small }}>
            {titleEn}
          </span>
        </div>
        <div
          className="flex items-center justify-center px-[5cqw] py-[4.5cqw]"
          style={{ background: `linear-gradient(180deg, ${foil}, ${shade(foil, -20)})`, color: palette.bg2 }}
        >
          <span
            className="text-center font-serif-cn"
            style={{ fontSize: titleSize, fontWeight: 600, letterSpacing: '0.04em', lineHeight: 1.3 }}
          >
            {title}
          </span>
        </div>
        <div className="flex flex-1 items-end justify-between px-[7cqw] pb-[11cqw]">
          <span style={{ fontSize: small, opacity: 0.85 }}>{author}</span>
        </div>
      </div>
    );
  }

  if (design === 'grid') {
    return (
      <div className="absolute inset-0 flex flex-col px-[7.5cqw] pt-[7.5cqw]">
        <div className="mb-[3cqw] h-px w-[24cqw]" style={{ background: foil, opacity: 0.8 }} />
        <div style={{ fontSize: titleSize, fontWeight: 600, lineHeight: 1.3 }} className="font-serif-cn">
          {title}
        </div>
        {subtitle ? (
          <div className="mt-[2.4cqw] opacity-70" style={{ fontSize: small, lineHeight: 1.6 }}>
            {subtitle}
          </div>
        ) : null}
        <div className="mt-auto mb-[11cqw] h-px w-full opacity-35" style={{ background: foil }} />
        <div className="absolute bottom-[11cqw] left-[7.5cqw]" style={{ fontSize: small }}>
          {author}
        </div>
      </div>
    );
  }

  if (design === 'type') {
    return (
      <div className="absolute inset-0">
        <div
          className="absolute right-[3cqw] top-[16%] select-none font-serif-cn leading-none"
          style={{ fontSize: 'clamp(56px, 58cqw, 140px)', color: foil, opacity: 0.16, fontWeight: 700 }}
        >
          {title[0]}
        </div>
        <div className="absolute inset-0 flex flex-col px-[8cqw] pt-[10cqw]">
          <span className="font-mono uppercase opacity-55" style={{ fontSize: small, letterSpacing: '0.28em' }}>
            {titleEn}
          </span>
          <div className="mt-[4cqw] font-serif-cn" style={{ fontSize: titleSize, fontWeight: 600, lineHeight: 1.26 }}>
            {title}
          </div>
          <div className="mt-[3cqw] h-px w-[32cqw]" style={{ background: foil, opacity: 0.7 }} />
          <div className="mt-auto mb-[11cqw]" style={{ fontSize: small, opacity: 0.9 }}>
            {author}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-[8cqw] text-center">
      <div className="w-[50cqw] opacity-70" style={{ borderTop: `1px solid ${foil}` }} />
      <div className="h-[2.4cqw]" />
      <div className="font-mono uppercase opacity-70" style={{ fontSize: small, letterSpacing: '0.3em' }}>
        {titleEn}
      </div>
      <div className="h-[3.4cqw]" />
      <div
        className="font-serif-cn"
        style={{ fontSize: titleSize, fontWeight: 600, lineHeight: 1.32, letterSpacing: '0.05em' }}
      >
        {title}
      </div>
      {subtitle ? (
        <div className="mt-[3cqw] opacity-75" style={{ fontSize: small, lineHeight: 1.6 }}>
          {subtitle}
        </div>
      ) : null}
      <div className="h-[3.4cqw]" />
      <div className="w-[50cqw] opacity-70" style={{ borderTop: `1px solid ${foil}` }} />
      <div className="mt-[7cqw] opacity-85" style={{ fontSize: small }}>
        {author}
      </div>
    </div>
  );
}

function shade(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amount));
  const b = Math.max(0, Math.min(255, (num & 0xff) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
