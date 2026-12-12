import Link from 'next/link';
import { BookCover } from '@/components/BookCover';
import { Bookshelf } from '@/components/Bookshelf';
import { ArrowRight, Bookmark, Info, Lamp, Loupe, OpenBook, Ornament } from '@/components/Icons';
import { PriceTable } from '@/components/PriceTable';
import { ReaderScene } from '@/components/ReaderScene';
import { Reveal } from '@/components/Reveal';
import { SectionHeading } from '@/components/SectionHeading';
import { DustMotes, SpineWall } from '@/components/SpineWall';
import { TwikooComments } from '@/components/TwikooComments';
import { shelfBooks } from '@/data/books';
import { hints, site, steps } from '@/data/site';

const heroBook = shelfBooks[0];

export default function HomePage() {
  return (
    <>
      {/* ───────────────── 首屏 ───────────────── */}
      <section className="relative overflow-hidden pb-16 pt-8 md:pb-24 md:pt-14">
        {/* 书架只在首屏下半部，压得很淡 */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.3] sm:opacity-[0.5]" aria-hidden="true">
          <div className="absolute inset-y-0 left-0 right-0 bottom-0 sm:left-[34%]">
            <SpineWall />
          </div>
        </div>
        {/* 纸色的雾气：文字永在纸上，不压在书脊上 */}
        <div
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(247,242,231,1)_0%,rgba(247,242,231,.99)_20%,rgba(247,242,231,.9)_42%,rgba(247,242,231,.62)_64%,rgba(247,242,231,.24)_86%,rgba(247,242,231,.1)_100%)] md:bg-[linear-gradient(104deg,rgba(247,242,231,1)_0%,rgba(247,242,231,.99)_32%,rgba(247,242,231,.92)_50%,rgba(247,242,231,.58)_68%,rgba(247,242,231,.14)_86%,rgba(247,242,231,.03)_100%)]"
          aria-hidden="true"
        />
        <DustMotes />

        <div className="shell relative">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
            <div className="animate-rise">
              <div className="flex items-center gap-4">
                <span className="kicker">私人书阁 · 电子书寻书服务</span>
                <span className="hidden h-px w-12 bg-line-strong sm:block" aria-hidden="true" />
                <span className="hidden font-mono text-[10px] uppercase tracking-[0.24em] text-ink-faint sm:block">
                  est. 2026
                </span>
              </div>

              <h1 className="display mt-7 text-[clamp(2.05rem,1.35rem+2.5vw,3.15rem)] text-ink">
                把你想要的那一本，
                <br />
                <span className="relative inline-block">
                  找出来
                  <span
                    className="absolute -bottom-1 left-0 h-[10px] w-full -skew-x-12 bg-brass/15"
                    aria-hidden="true"
                  />
                </span>
                。
              </h1>

              <p className="lede mt-8 max-w-[34rem]">
                这间屋子里没有搜索引擎的噪点，只有一排排书架和一盏台灯。
                你只要说出书名、书号，或者任何一点模糊的印象 ——
                剩下的，交给我在书架之间慢慢翻。
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link href="/find" className="btn btn-primary">
                  委托寻书
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/orders" className="btn btn-ghost">
                  查我的委托
                </Link>
              </div>

              <div className="mt-11 max-w-[34rem] border-y border-line/80">
                <div className="flex flex-col divide-y divide-line/70 sm:flex-row sm:divide-x sm:divide-y-0">
                  {site.stats.map((stat, index) => (
                    <div
                      key={stat.label}
                      className={`flex items-baseline justify-between gap-3 py-3 sm:block sm:flex-1 sm:py-3.5 ${
                        index === 0 ? 'sm:pr-4' : index === 2 ? 'sm:pl-4' : 'sm:px-4'
                      }`}
                    >
                      <div className="flex items-baseline gap-1 whitespace-nowrap">
                        <span className="font-serif-cn text-[19px] font-semibold leading-none text-ink">
                          {stat.value}
                        </span>
                        <span className="text-[10.5px] text-ink-mute">{stat.unit}</span>
                      </div>
                      <div className="text-right text-[11px] leading-snug text-ink-faint sm:mt-2 sm:text-left">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 阅读者 */}
            <div className="relative mx-auto w-full max-w-[520px]">
              <div
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                  background:
                    'radial-gradient(closest-side at 52% 54%, rgba(251,247,238,.97), rgba(251,247,238,.8) 46%, rgba(251,247,238,0) 78%)',
                }}
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                  background:
                    'radial-gradient(closest-side at 62% 52%, rgba(201,154,78,.16), rgba(201,154,78,.04) 60%, transparent 76%)',
                }}
                aria-hidden="true"
              />
              <ReaderScene className="relative mx-auto w-full text-ink/80" />

              {/* 地上散着的两本 */}
              <div className="absolute bottom-[11%] left-[-6%] hidden w-[66px] rotate-[-7deg] sm:block">
                <div className="w-full shadow-book">
                  <BookCover book={heroBook} compact />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-14 flex items-center gap-5 md:mt-20">
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-faint">
              往下走 · 看看书架上有什么
            </span>
            <span className="h-px flex-1 bg-gradient-to-r from-line-strong/80 to-transparent" />
            <span className="font-mono text-[13px] text-ink-faint">↓</span>
          </div>
        </div>
      </section>

      {/* ───────────────── 三步 ───────────────── */}
      <section id="流程" className="relative py-20 md:py-24">
        <div className="shell">
          <SectionHeading
            kicker="How it works"
            title="三步，剩下的交给我"
            lede="不需要注册、不需要下载 App。填一张委托单，付一次寻书费，剩下的我在书架之间完成。"
          />

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <Reveal key={step.no} delay={index * 90}>
                <article className="catalog lift flex h-full flex-col rounded-sm px-7 pb-8 pt-9">
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-[11px] tracking-[0.26em] text-brass">{step.no}</span>
                    <span className="text-ink-faint">
                      {index === 0 ? (
                        <Loupe className="h-5 w-5" />
                      ) : index === 1 ? (
                        <Bookmark className="h-5 w-5" />
                      ) : (
                        <OpenBook className="h-5 w-5" />
                      )}
                    </span>
                  </div>
                  <h3 className="mt-7 font-serif-cn text-[17.5px] font-semibold tracking-[0.04em] text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-3.5 text-[13px] leading-[1.95] text-ink-mute">{step.body}</p>
                  <div className="mt-auto pt-7">
                    <div className="h-px w-full bg-gradient-to-r from-line to-transparent" />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────── 书架 ───────────────── */}
      <section id="书架" className="relative py-16 md:py-20">
        <div className="shell">
          <SectionHeading
            kicker="On the shelf"
            title="这是一间书很多的屋子"
            lede="下面这些只是随手抽出来的样书。真正的馆藏在书架深处 —— 二十万册电子书的存在，是看不见的那部分。"
          />
          <div className="mt-12">
            <Bookshelf />
          </div>
        </div>
      </section>

      {/* ───────────────── 引言 ───────────────── */}
      <section className="relative py-16 md:py-24">
        <div className="shell">
          <div className="mx-auto max-w-[46rem] text-center">
            <Lamp className="mx-auto h-7 w-7 text-brass/70" />
            <blockquote className="display mt-8 text-[clamp(1.35rem,1.05rem+1.1vw,1.95rem)] leading-[1.75] text-ink-soft">
              「一本书被找到的那一刻，
              <br className="hidden sm:block" />
              它才算真正开始被人读。」
            </blockquote>
            <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.28em] text-ink-faint">
              馆主手记 · 关于找书这件事
            </p>
            <Ornament className="mx-auto mt-8 h-5 w-11 text-brass/50" />
          </div>
        </div>
      </section>

      {/* ───────────────── 线索提示 ───────────────── */}
      <section id="线索" className="relative py-16 md:py-24">
        <div className="shell">
          <div className="grid gap-14 lg:grid-cols-[0.92fr_1.08fr] lg:items-start">
            <div>
              <SectionHeading
                kicker="Before you ask"
                title="为了帮你找到它，请给我这些"
                lede="你不需要准备得很完整。哪怕只有一句「封面是蓝色的，讲一个男孩和一只狐狸」，我也能顺着找下去。线索越具体，找得越快、越准。"
              />

              <div className="mt-10 flex items-start gap-3 rounded-sm border border-brass/25 bg-brass/[0.06] px-5 py-4">
                <Info className="mt-[2px] h-4 w-4 shrink-0 text-brass-dark" />
                <p className="text-[12.5px] leading-[1.95] text-ink-soft">
                  如果你只知道书名、或者只有一串书号 —— 那就够了，直接下单即可。
                  下单时有一段留言框，可以补充任何你想到的细节。
                </p>
              </div>
            </div>

            <div className="grid gap-3.5">
              {hints.map((hint, index) => (
                <Reveal key={hint.key} delay={index * 60}>
                  <div className="group flex items-baseline gap-4 border-b border-line/80 pb-3.5 transition-colors duration-300 hover:border-brass/40">
                    <span className="w-[3.6rem] shrink-0 font-serif-cn text-[14.5px] font-semibold tracking-[0.1em] text-ink">
                      {hint.key}
                    </span>
                    <span className="flex-1 border-b border-dotted border-line-strong/70 pb-2 text-[13px] leading-[1.8] text-ink-mute">
                      {hint.value}
                    </span>
                    <span className="font-mono text-[9.5px] text-ink-faint/70">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                </Reveal>
              ))}

              <div className="mt-4 rounded-sm border border-line bg-paper-soft/50 px-6 py-6">
                <div className="field-key">线索的样子</div>
                <div className="mt-4 space-y-3 text-[13px] leading-[1.9]">
                  <p className="flex gap-3 text-ink-faint">
                    <span className="shrink-0 font-mono text-[10px] tracking-[0.16em] text-ink-faint/80">
                      模糊
                    </span>
                    <span className="line-through decoration-ink-faint/40">
                      帮我找一本小说，忘了名字
                    </span>
                  </p>
                  <p className="flex gap-3 text-ink-soft">
                    <span className="shrink-0 font-mono text-[10px] tracking-[0.16em] text-brass">
                      具体
                    </span>
                    <span>
                      书名里好像有个「园」字，深蓝封面，日本作者，讲一个女孩在图书馆工作，
                      2019 年前后出版，书店里见过平装本
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────── 价格 ───────────────── */}
      <section id="价格" className="relative py-16 md:py-24">
        <div className="shell">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
            <SectionHeading
              kicker="Pricing"
              title="按本计价，越往后越便宜"
              lede="第一本 4.99 元，第 2–5 本每本 3.99 元，第 6 本起每本 2.99 元。费用是寻书的劳务费，不是书款。"
            />
            <PriceTable />
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-6 rounded-sm border border-line bg-paper-soft/60 px-7 py-6">
            <p className="text-[13px] leading-[1.9] text-ink-mute">
              想好了就下单。支付前可以留言；找到之后再动手，找不到全额退。
            </p>
            <Link href="/find" className="btn btn-primary">
              填一张委托单
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ───────────────── 留言 ───────────────── */}
      <section id="留言" className="relative py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            kicker="Guest book"
            title="馆内留言"
            lede="找到的书、没找到的书、想问的问题，都可以留在这里。留言板是公开的，请不要留下联系方式以外的隐私信息。"
          />
          <div className="mt-10 max-w-[52rem]">
            <Reveal>
              <TwikooContents />
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}

function TwikooContents() {
  return <TwikooComments />;
}
