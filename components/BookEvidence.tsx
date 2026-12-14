import type { BookMeta } from '@/lib/types';

const ACCESS_LABEL: Record<string, { text: string; tone: string }> = {
  public: { text: '公有领域 · 可全文阅读', tone: 'border-olive/40 bg-olive/[0.07] text-olive' },
  borrowable: { text: '可在线借阅', tone: 'border-brass/40 bg-brass/[0.07] text-brass-dark' },
  printdisabled: { text: '有扫描件 · 借阅受限', tone: 'border-line bg-paper-deep/40 text-ink-mute' },
  no_ebook: { text: '暂无公开电子版', tone: 'border-line bg-paper-deep/40 text-ink-mute' },
};

/**
 * 没有目录时，也别让用户空手走。
 * 这里把公开记录里所有能用来「确认是不是这本书」的东西摊出来：
 * 版本数、年份跨度、其他出版社、装帧、电子可读状态、能翻内页的扫描件。
 */
export function BookEvidence({ book }: { book: BookMeta }) {
  const years = book.publishYears || [];
  const yearSpan =
    years.length > 1 ? `${years[0]}–${years[years.length - 1]}` : years[0];
  const access = book.ebookAccess ? ACCESS_LABEL[book.ebookAccess] : undefined;
  const workId = book.key.startsWith('openlibrary:') ? book.key.split(':')[1] : '';
  const editionsUrl = workId ? `https://openlibrary.org/works/${workId}/editions` : undefined;
  const iaId = book.iaIds?.[0];

  const facts: { label: string; value: string }[] = [];
  if (book.editionCount && book.editionCount > 1) {
    facts.push({ label: '收录版本', value: `${book.editionCount} 个${yearSpan ? ` · ${yearSpan}` : ''}` });
  } else if (yearSpan) {
    facts.push({ label: '出版年份', value: yearSpan });
  }
  const publishers = book.publishers || [];
  if (publishers.length > 1) {
    facts.push({ label: '其他出版方', value: publishers.slice(1, 4).join(' / ') });
  }
  if (book.physicalFormat) {
    facts.push({ label: '装帧', value: book.physicalFormat });
  }
  if (book.categories?.length) {
    facts.push({ label: '主题', value: book.categories.slice(0, 4).join(' · ') });
  }

  if (!facts.length && !access && !editionsUrl && !iaId) return null;

  return (
    <div className="mt-3 rounded-sm border border-line/80 bg-paper-soft/40 px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="field-key">版本与获取</span>
        <div className="flex flex-wrap items-center gap-2">
          {access ? (
            <span className={`pill ${access.tone} text-[10.5px]`}>{access.text}</span>
          ) : null}
        </div>
      </div>

      {facts.length ? (
        <dl className="mt-2.5 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
          {facts.map((fact) => (
            <div key={fact.label} className="flex gap-2 text-[11.5px] leading-[1.7]">
              <dt className="shrink-0 text-ink-faint">{fact.label}</dt>
              <dd className="min-w-0 text-ink-soft">{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {editionsUrl || iaId ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {editionsUrl ? (
            <a
              href={editionsUrl}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint underline decoration-line underline-offset-4 transition-colors hover:text-brass-dark"
            >
              看全部版本与封面 ↗
            </a>
          ) : null}
          {iaId ? (
            <a
              href={`https://archive.org/details/${iaId}`}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint underline decoration-line underline-offset-4 transition-colors hover:text-brass-dark"
            >
              翻这版的内页（Internet Archive）↗
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
