import Link from 'next/link';
import { AnimalFamily } from '@/components/AnimalFamily';
import { AnimalTierGrid } from '@/components/AnimalTier';
import { ArrowRight, Bookmark, Lamp, Loupe, OpenBook, Ornament } from '@/components/Icons';
import { DustMotes, SpineWall } from '@/components/SpineWall';
import { HeroSpotlight } from '@/components/HeroSpotlight';
import { Reveal } from '@/components/Reveal';
import { SectionHeading } from '@/components/SectionHeading';
import { ShelfGrid } from '@/components/ShelfGrid';
import { TwikooComments } from '@/components/TwikooComments';
import { allCatalogMeta } from '@/lib/books';
import { catalogCategories } from '@/data/catalog';
import { faq, hints, site, steps } from '@/data/site';

const STEP_ICONS = [Bookmark, Loupe, OpenBook, Lamp];

export default function HomePage() {
  const shelf = allCatalogMeta();

  return (
    <>
      {/* ───────────────── 首屏 ───────────────── */}
      <section className="relative overflow-hidden pb-10 pt-8 md:pb-14 md:pt-12">
        <div className="pointer-events-none absolute inset-0 opacity-[0.3] sm:opacity-[0.45]" aria-hidden="true">
          <div className="absolute inset-y-0 bottom-0 left-0 right-0 sm:left-[30%]">
            <SpineWall />
          </div>
        </div>
        <div
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(247,242,231,1)_0%,rgba(247,242,231,.99)_20%,rgba(247,242,231,.9)_42%,rgba(247,242,231,.62)_64%,rgba(247,242,231,.24)_86%,rgba(247,242,231,.1)_100%)] md:bg-[linear-gradient(104deg,rgba(247,242,231,1)_0%,rgba(247,242,231,.99)_34%,rgba(247,242,231,.92)_52%,rgba(247,242,231,.58)_70%,rgba(247,242,231,.14)_88%,rgba(247,242,231,.03)_100%)]"
          aria-hidden="true"
        />
        <DustMotes />
        <HeroSpotlight />

        <div className="shell relative">
          <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6">
            <div className="animate-rise">
              <div className="flex items-center gap-4">
                <span className="kicker">私人书阁 · 猎户与动物家族</span>
                <span className="hidden h-px w-12 bg-line-strong sm:block" aria-hidden="true" />
                <span className="hidden font-mono text-[10px] uppercase tracking-[0.24em] text-ink-faint sm:block">
                  est. 2026
                </span>
              </div>

              <h1 className="display mt-7 text-[clamp(2.05rem,1.35rem+2.5vw,3.15rem)] text-ink">
                你只管说出那本书，
                <br />
                <span className="relative inline-block">
                  剩下的交给它
                  <span
                    className="absolute -bottom-1 left-0 h-[10px] w-full -skew-x-12 bg-brass/15"
                    aria-hidden="true"
                  />
                </span>
                。
              </h1>

              <p className="lede mt-7 max-w-[34rem]">
                先在馆里做一次免费的初步搜索：书名、作者、出版社、ISBN、目录，都摆到你面前。
                确认是它之后，再打赏放出一只伙计——猎犬、响尾蛇、美洲猎豹，腿脚和鼻子都不一样。
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link href="/search" className="btn btn-primary">
                  说出我要找的书
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/orders" className="btn btn-ghost">
                  我的搜索记录
                </Link>
              </div>

              <div className="mt-10 max-w-[34rem] border-y border-line/80">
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

            <div className="relative mx-auto w-full max-w-[560px]">
              <div
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                  background:
                    'radial-gradient(closest-side at 50% 55%, rgba(251,247,238,.96), rgba(251,247,238,.78) 48%, rgba(251,247,238,0) 78%)',
                }}
                aria-hidden="true"
              />
              <AnimalFamily className="relative w-full text-ink/80" />
            </div>
          </div>

          <div className="mt-12 flex items-center gap-5 md:mt-16">
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-faint">
              往下走 · 挑一位伙计
            </span>
            <span className="h-px flex-1 bg-gradient-to-r from-line-strong/80 to-transparent" />
            <span className="font-mono text-[13px] text-ink-faint">↓</span>
          </div>
        </div>
      </section>

      {/* ───────────────── 四步 ───────────────── */}
      <section id="流程" className="relative py-16 md:py-20">
        <div className="shell">
          <SectionHeading
            kicker="How it works"
            title="四步，从线索到猎物"
            lede="初步搜索不花钱，看到全部书目信息之后你再决定要不要打赏。"
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = STEP_ICONS[index] || Bookmark;
              return (
                <Reveal key={step.no} delay={index * 80}>
                  <article className="catalog lift flex h-full flex-col rounded-sm px-6 pb-7 pt-8">
                    <div className="flex items-start justify-between">
                      <span className="font-mono text-[11px] tracking-[0.24em] text-brass">
                        {step.no}
                      </span>
                      <Icon className="h-5 w-5 text-ink-faint" />
                    </div>
                    <h3 className="mt-6 font-serif-cn text-[16.5px] font-semibold tracking-[0.04em] text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-[12.5px] leading-[1.95] text-ink-mute">{step.body}</p>
                    <div className="mt-auto pt-6">
                      <div className="h-px w-full bg-gradient-to-r from-line to-transparent" />
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────────────── 打赏三档 ───────────────── */}
      <section id="打赏" className="relative py-16 md:py-20">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              kicker="Tip & dispatch"
              title="打赏哪一档，就放哪位伙计"
              lede="搜索会消耗算力、网络和时间，这就是打赏对应的东西。范围越大、鼻子越灵，回来得越快。"
            />
            <Link href="/search" className="btn btn-ghost !py-3">
              先做免费的初步搜索
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12">
            <AnimalTierGrid />
          </div>
        </div>
      </section>

      {/* ───────────────── 书架 ───────────────── */}
      <section id="书架" className="relative py-16 md:py-20">
        <div className="shell">
          <SectionHeading
            kicker="On the shelf"
            title="这是一间书很多的屋子"
            lede="文学、艺术、古典、诗歌、数学，也有不少外面不常见的外国书。下面这些只是随手抽出来的样书。"
          />
          <div className="mt-11">
            <ShelfGrid books={shelf} categories={[...catalogCategories]} />
          </div>
        </div>
      </section>

      {/* ───────────────── 引言 ───────────────── */}
      <section className="relative py-12 md:py-16">
        <div className="shell">
          <div className="mx-auto max-w-[46rem] text-center">
            <Lamp className="mx-auto h-7 w-7 text-brass/70" />
            <blockquote className="display mt-7 text-[clamp(1.3rem,1.05rem+1vw,1.85rem)] leading-[1.8] text-ink-soft">
              「书不会跑。跑的是我这几条腿。」
            </blockquote>
            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.28em] text-ink-faint">
              {site.hunter.name} · 手记
            </p>
            <Ornament className="mx-auto mt-7 h-5 w-11 text-brass/50" />
          </div>
        </div>
      </section>

      {/* ───────────────── 线索提示 ───────────────── */}
      <section id="线索" className="relative py-16 md:py-20">
        <div className="shell">
          <div className="grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-start">
            <div>
              <SectionHeading
                kicker="Before you ask"
                title="为了帮你找到它，请给我这些"
                lede="你不需要准备得很完整。哪怕只有一句「封面是蓝色的，讲一个男孩和一只狐狸」，也能顺着找下去。"
              />
              <div className="mt-9 flex items-start gap-3 rounded-sm border border-brass/25 bg-brass/[0.06] px-5 py-4">
                <Loupe className="mt-[2px] h-4 w-4 shrink-0 text-brass-dark" />
                <p className="text-[12.5px] leading-[1.95] text-ink-soft">
                  只知道书名、或者只有一串书号？那就够了。初步搜索免费，找到候选书目之后再决定是否打赏。
                </p>
              </div>
            </div>

            <div className="grid gap-3.5">
              {hints.map((hint, index) => (
                <Reveal key={hint.key} delay={index * 55}>
                  <div className="flex items-baseline gap-4 border-b border-line/80 pb-3.5 transition-colors duration-300 hover:border-brass/40">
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
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────── 常见问题 ───────────────── */}
      <section id="问答" className="relative py-16 md:py-20">
        <div className="shell">
          <SectionHeading
            kicker="Questions"
            title="打赏之前，你可能想知道"
            lede="这几条是读者问得最多的。看不懂的地方，直接在下面留言。"
          />
          <div className="mt-11 grid gap-4 md:grid-cols-2">
            {faq.map((item, index) => (
              <Reveal key={item.q} delay={index * 60}>
                <div className="catalog h-full rounded-sm px-6 pb-6 pt-7">
                  <h3 className="font-serif-cn text-[15px] font-semibold leading-[1.7] text-ink">
                    {item.q}
                  </h3>
                  <p className="mt-2.5 text-[12.5px] leading-[1.95] text-ink-mute">{item.a}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────── 留言 ───────────────── */}
      <section id="留言" className="relative py-16 md:py-20">
        <div className="shell">
          <SectionHeading
            kicker="Guest book"
            title="馆内留言"
            lede="找到的书、没找到的书、想问的问题，都可以留在这里。留言板是公开的，别写隐私信息。"
          />
          <div className="mt-9 max-w-[52rem]">
            <Reveal>
              <TwikooComments />
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
