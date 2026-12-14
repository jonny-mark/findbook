'use client';

import { BookEvidence } from './BookEvidence';
import { TocFacsimile } from './TocFacsimile';
import type { BookMeta } from '@/lib/types';

const TOC_SOURCE_LABEL: Record<string, string> = {
  catalog: '馆藏样例编排',
  openlibrary: 'Open Library 版本记录',
  description: '出版社简介摘录',
  scan: 'Internet Archive 扫描件',
};

/**
 * 一条命中里的「目录」区域，按拿到的证据强弱依次展示：
 *   1. 真·原书目录页（Internet Archive 扫描件）——最直观
 *   2. 目录页样张（用条目排出来的版式示意图）
 *   3. 两者都没有时，摊开版本与获取信息，别让用户空手走
 */
export function BookTocBlock({
  book,
  open,
  onToggle,
}: {
  book: BookMeta;
  open: boolean;
  onToggle: () => void;
}) {
  const toc = book.toc || [];
  const shown = open ? toc : toc.slice(0, 4);
  const scan = book.tocScan;

  return (
    <div className="mt-4 border-t border-line/70 pt-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="field-key">
          {scan ? '原书目录页' : '目录预览'}
          <span className="ml-2 normal-case tracking-[0.06em] text-ink-faint">
            {scan ? TOC_SOURCE_LABEL.scan : TOC_SOURCE_LABEL[book.tocFrom || 'catalog'] || ''}
          </span>
        </span>
        {toc.length ? (
          <span className="font-mono text-[10px] tracking-[0.14em] text-ink-faint">
            {open ? `全 ${toc.length} 条` : `前 4 / ${toc.length} 条`}
          </span>
        ) : null}
      </div>

      {/* 1. 真扫描件 */}
      {scan ? (
        <div className="mt-2.5">
          <a
            href={scan.readerUrl}
            target="_blank"
            rel="noreferrer"
            className="block overflow-hidden rounded-sm border border-line bg-paper-soft/60"
            title="在 Internet Archive 里翻这一页"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={scan.imageUrl}
              alt={`《${book.title}》原书目录页扫描件`}
              referrerPolicy="no-referrer"
              decoding="async"
              className="block h-[420px] w-full object-cover object-[center_26%]"
            />
          </a>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[9.5px] tracking-[0.14em] text-ink-faint">
              扫描件第 {scan.page} 页 · 上为页面顶部，点开看整页
            </span>
            <a
              href={scan.readerUrl}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-faint underline decoration-line underline-offset-4 transition-colors hover:text-brass-dark"
            >
              在扫描件里翻 ↗
            </a>
          </div>
        </div>
      ) : null}

      {/* 2. 目录页样张 */}
      {toc.length ? (
        <div className="mt-2.5">
          <TocFacsimile book={book} lines={shown} columns={shown.length > 8 ? 2 : 1} />
        </div>
      ) : null}

      {/* 3. 没有目录时：版本与获取 */}
      {!toc.length ? (
        <>
          <p className="mt-2 text-[11.5px] leading-[1.85] text-ink-faint">
            公开数据里没有收录这本书的目录。下面这些是同一份记录里的版本信息，够用来核对是不是你要的那一本；
            打赏之后猎户还会按这个版本再核一遍。
          </p>
          <BookEvidence book={book} />
        </>
      ) : null}

      {/* 有扫描件也有条目时，文字目录默认收起，给一个展开入口 */}
      {toc.length ? (
        <div className="mt-2">
          <BookEvidence book={book} />
          {toc.length > 4 ? (
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={open}
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-sm border border-dashed border-line-strong/80 bg-paper-soft/40 py-2.5 text-[12px] tracking-[0.06em] text-ink-mute transition-colors duration-300 hover:border-brass/60 hover:text-brass-dark"
            >
              {open ? '收起目录' : `展开剩余 ${toc.length - 4} 条目录`}
              <span className="font-mono text-[11px]">{open ? '↑' : '↓'}</span>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
