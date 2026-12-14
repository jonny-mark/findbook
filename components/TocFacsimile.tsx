import type { BookMeta } from '@/lib/types';
import { TOC_LEVEL_ONE, tocPageNumbers } from '@/lib/toc';

/**
 * 目录页样张。
 *
 * 真书的目录是一整页：居中是「目录」两个字，条目用点线连到页码——
 * 光列一串标题不够直观，这里按书页的版式把目录「临摹」出来。
 *
 * 说明：这是排版示意，不是原书扫描件（我们没有、也不该有原书扫描件）。
 * 页码由书名与条目序位推出来，只为还原版式，不当真。
 */
export function TocFacsimile({
  book,
  lines,
  columns = 1,
  showFooterNote = true,
  className = '',
}: {
  book: Pick<BookMeta, 'title' | 'authors' | 'publisher' | 'year'>;
  lines: string[];
  columns?: 1 | 2;
  showFooterNote?: boolean;
  className?: string;
}) {
  if (!lines.length) return null;

  const pages = tocPageNumbers(`${book.title}|${book.publisher || ''}`, lines.length);
  const runningHead = [book.publisher, book.year].filter(Boolean).join(' · ');

  return (
    <div className={`toc-sheet ${className}`}>
      <div className="toc-sheet-inner">
        <div className="toc-running-head">
          <span>{runningHead || '馆藏记录'}</span>
          <span>{book.authors?.[0] || ''}</span>
        </div>

        <div className="toc-title">
          <span>目　录</span>
          <i />
        </div>

        <div
          className="toc-entries"
          style={columns === 2 ? { columnCount: 2, columnGap: '2.6rem' } : undefined}
        >
          {lines.map((line, index) => {
            const isHead = TOC_LEVEL_ONE.test(line);
            return (
              <div
                key={`${line}-${index}`}
                className={`toc-row ${isHead ? 'toc-row-head' : ''}`}
                style={columns === 2 ? { breakInside: 'avoid' } : undefined}
              >
                <span className="toc-label">{line}</span>
                <span className="toc-leader" aria-hidden="true" />
                <span className="toc-page">{pages[index]}</span>
              </div>
            );
          })}
        </div>

        {showFooterNote ? (
          <div className="toc-foot">
            <span>版式示意 · 非扫描件</span>
            <span>{lines.length} 条</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
