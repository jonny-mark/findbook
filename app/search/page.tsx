import type { Metadata } from 'next';
import Link from 'next/link';
import { SearchClient } from '@/components/SearchClient';
import { SectionHeading } from '@/components/SectionHeading';
import { ArrowRight, Lamp, Loupe } from '@/components/Icons';
import { hints, site } from '@/data/site';

export const metadata: Metadata = {
  title: '开始搜索',
  description: '说出书名、书号或一点线索，先做一次免费的初步搜索；确认之后再打赏放猎。',
};

export default function SearchPage() {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[300px] bg-[radial-gradient(80%_100%_at_50%_0%,rgba(255,252,244,.95),transparent_70%)]" />

      <div className="shell relative pb-24 pt-12 md:pt-16">
        <div className="flex items-center gap-4">
          <span className="kicker">Commission · 开始搜索</span>
          <span className="h-px w-12 bg-line-strong" aria-hidden="true" />
          <Lamp className="h-4 w-4 text-brass/70" />
        </div>

        <h1 className="display mt-6 max-w-[38rem] text-[clamp(1.9rem,1.4rem+2vw,2.8rem)] text-ink">
          先说线索，<br />
          再决定要不要放狗。
        </h1>
        <p className="lede mt-5 max-w-[40rem]">
          第一步的初步搜索是免费的：把匹配到的书摊开给你看清。确认是它之后，才轮到打赏和猎户的动物出场。
        </p>

        <div className="mt-11 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <SearchClient />

          <aside className="space-y-4 lg:sticky lg:top-[96px]">
            <div className="catalog rounded-sm px-6 pb-6 pt-7">
              <div className="field-key">线索清单</div>
              <ul className="mt-4 space-y-2.5">
                {hints.map((hint) => (
                  <li key={hint.key} className="flex gap-3 text-[12px] leading-[1.85]">
                    <span className="w-[2.9rem] shrink-0 font-serif-cn text-[13px] font-semibold text-ink">
                      {hint.key}
                    </span>
                    <span className="text-ink-mute">{hint.value}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-start gap-2.5 rounded-sm border border-dashed border-line-strong/70 bg-paper-soft/40 px-5 py-4">
              <Loupe className="mt-[2px] h-3.5 w-3.5 shrink-0 text-ink-faint" />
              <p className="text-[11.5px] leading-[1.85] text-ink-faint">
                初步搜索会把候选书目、ISBN 与目录摆给你看，但它不等于「已经找到」。真正把猎物叼回来的是打赏之后放出去的那只动物。
              </p>
            </div>

            <Link href="/orders" className="btn btn-ghost w-full">
              我已经搜索过了
              <ArrowRight className="h-4 w-4" />
            </Link>

            <p className="px-1 text-[11px] leading-[1.85] text-ink-faint">
              开始搜索即表示你已阅读并同意
              <Link href={site.legal.disclaimer.href} className="mx-1 text-brass-dark underline underline-offset-4">
                免责声明
              </Link>
              与
              <Link href={site.legal.terms.href} className="mx-1 text-brass-dark underline underline-offset-4">
                用户协议
              </Link>
              。
            </p>
          </aside>
        </div>

        <div className="mt-20">
          <SectionHeading
            kicker="After you confirm"
            title="确认之后，就是挑一位伙计的事"
            lede="三档打赏对应三位动物，范围、嗅觉、用时都写在档案卡上。"
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { name: '西班牙猎犬', price: '2.99', detail: '方圆 20 公里 · 60 分钟' },
              { name: '响尾蛇', price: '3.99', detail: '方圆 40 公里 · 10 分钟' },
              { name: '美洲猎豹', price: '4.99', detail: '方圆 100 公里 · 3 分钟' },
            ].map((row) => (
              <div key={row.name} className="rounded-sm border border-line bg-paper-soft/50 px-5 py-4">
                <div className="flex items-baseline justify-between">
                  <span className="font-serif-cn text-[14.5px] font-semibold text-ink">{row.name}</span>
                  <span className="font-serif-cn text-[16px] text-brass-dark">¥{row.price}</span>
                </div>
                <div className="mt-1.5 font-mono text-[10px] tracking-[0.08em] text-ink-faint">
                  {row.detail}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
