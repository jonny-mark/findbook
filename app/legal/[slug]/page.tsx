import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { disclaimerDoc, legalDocs, termsDoc, type LegalBlock } from '@/data/legal';
import { ArrowRight, Ornament } from '@/components/Icons';

const DOCS = { disclaimer: disclaimerDoc, terms: termsDoc } as const;

export function generateStaticParams() {
  return legalDocs.map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const doc = DOCS[slug as keyof typeof DOCS];
  if (!doc) return { title: '条款' };
  return {
    title: doc.title,
    description: `${doc.title}（更新于 ${doc.updated}）`,
  };
}

function Block({ block }: { block: LegalBlock }) {
  if (block.kind === 'h3') {
    return <h3 className="mt-6 font-serif-cn text-[15px] font-semibold text-ink">{block.text}</h3>;
  }
  if (block.kind === 'ul') {
    return (
      <ul className="mt-3 space-y-2">
        {block.items.map((item) => (
          <li key={item} className="flex gap-3 text-[13px] leading-[1.95] text-ink-soft">
            <span className="mt-[10px] block h-[3px] w-[3px] shrink-0 rounded-full bg-ink-faint" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  }
  return <p className="mt-3 text-[13.5px] leading-[2] text-ink-soft">{block.text}</p>;
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = DOCS[slug as keyof typeof DOCS];
  if (!doc) notFound();

  const other = slug === 'disclaimer' ? termsDoc : disclaimerDoc;

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[240px] bg-[radial-gradient(80%_100%_at_50%_0%,rgba(255,252,244,.95),transparent_70%)]" />

      <div className="shell relative pb-24 pt-12 md:pt-16">
        <div className="flex items-center gap-4">
          <span className="kicker">{doc.kicker}</span>
          <span className="h-px w-12 bg-line-strong" aria-hidden="true" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
            更新 {doc.updated}
          </span>
        </div>

        <h1 className="display mt-6 max-w-[40rem] text-[clamp(1.8rem,1.4rem+1.8vw,2.6rem)] text-ink">
          {doc.title}
        </h1>

        <div className="mt-10 grid gap-12 lg:grid-cols-[0.28fr_0.72fr] lg:items-start">
          <aside className="lg:sticky lg:top-[96px]">
            <div className="rounded-sm border border-line bg-paper-soft/50 px-5 py-5">
              <div className="field-key">目录</div>
              <ol className="mt-3 space-y-2">
                {doc.sections.map((section, index) => (
                  <li key={section.title} className="text-[11.5px] leading-[1.7] text-ink-mute">
                    <a
                      href={`#sec-${index}`}
                      className="transition-colors hover:text-brass-dark"
                    >
                      {section.title || `第 ${index + 1} 部分`}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
            <Link
              href={other.slug === 'disclaimer' ? '/legal/disclaimer' : '/legal/terms'}
              className="btn btn-ghost mt-4 w-full !py-2.5 !text-[12px]"
            >
              看《{other.navLabel}》
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </aside>

          <article className="catalog rounded-sm px-6 pb-10 pt-9 md:px-10">
            <p className="text-[13.5px] leading-[2] text-ink-soft">
              <span className="mr-2 font-mono text-[10px] uppercase tracking-[0.18em] text-brass">
                更新日期
              </span>
              {doc.updated}
            </p>
            <p className="mt-4 rounded-sm border-l-2 border-brass/60 bg-brass/[0.05] px-4 py-3.5 text-[13px] leading-[1.95] text-ink-soft">
              {doc.intro}
            </p>

            {doc.sections.map((section, index) => (
              <section key={section.title || index} id={`sec-${index}`} className="mt-9 scroll-mt-28">
                {section.title ? (
                  <h2 className="font-serif-cn text-[17px] font-semibold tracking-[0.04em] text-ink">
                    {section.title}
                  </h2>
                ) : null}
                {section.blocks.map((block, blockIndex) => (
                  <Block key={blockIndex} block={block} />
                ))}
              </section>
            ))}

            <Ornament className="mx-auto mt-12 h-5 w-11 text-brass/50" />
            <p className="mt-6 text-center text-[11.5px] leading-[1.9] text-ink-faint">
              本页为发布方提供的原文，如有异议以原文为准。
              <br />
              需要补充权利人信息或联系方式，请直接替换 <code className="font-mono">data/legal.ts</code> 中的占位符。
            </p>
          </article>
        </div>
      </div>
    </div>
  );
}
