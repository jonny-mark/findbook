import Link from 'next/link';
import { site } from '@/data/site';
import { Ornament } from './Icons';

const FOOTER_SPINES = [
  [9, 26], [14, 34], [7, 22], [18, 40], [11, 30], [22, 44], [8, 20], [15, 36],
  [12, 28], [19, 38], [9, 24], [16, 32], [13, 42], [10, 26], [20, 34], [8, 22],
  [17, 38], [12, 30], [23, 45], [11, 24], [15, 33], [9, 21], [18, 41], [13, 29],
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-24 overflow-hidden bg-night text-[#E5DBC6]">
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[52rem] -translate-x-1/2 rounded-full opacity-60"
        style={{
          background:
            'radial-gradient(closest-side, rgba(201,154,78,.35), rgba(201,154,78,.08) 55%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      <div
        className="relative mx-auto flex max-w-[1180px] items-end justify-center gap-[3px] px-6 opacity-45"
        aria-hidden="true"
      >
        {FOOTER_SPINES.map(([w, h], i) => (
          <span
            key={i}
            className="block shrink-0 rounded-t-[1px]"
            style={{
              width: w,
              height: h,
              background: 'linear-gradient(180deg, rgba(232,222,201,.30), rgba(232,222,201,.08))',
            }}
          />
        ))}
      </div>
      <div className="h-px w-full bg-[linear-gradient(90deg,transparent,rgba(201,154,78,.55),transparent)]" />

      <div className="shell relative pb-14 pt-16">
        <div className="grid gap-14 md:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="flex items-center gap-3">
              <span
                className="seal h-9 w-9 border-[#c9a45c]/60 text-[15px] font-semibold"
                style={{ color: '#E4C68C', background: 'rgba(201,154,78,.07)' }}
              >
                寻
              </span>
              <div className="leading-none">
                <div className="font-serif-cn text-[17px] font-semibold tracking-[0.14em]">
                  {site.name}
                </div>
                <div className="mt-[7px] font-mono text-[9px] uppercase tracking-[0.34em] text-[#9c8f79]">
                  {site.nameEn}
                </div>
              </div>
            </div>

            <p className="mt-7 max-w-[30rem] font-serif-cn text-[15px] leading-[2] text-[#C7BAA1]">
              {site.tagline}
            </p>
            <p className="mt-3 max-w-[30rem] text-[13px] leading-[1.95] text-[#8f8574]">
              {site.hunter.bio}
            </p>

            <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4 text-[13px] text-[#9c8f79]">
              <div>
                <div className="field-key !text-[#7d7364]">邮件</div>
                <div className="mt-1.5 text-[#D6C9B1]">{site.contact.email}</div>
              </div>
              <div>
                <div className="field-key !text-[#7d7364]">微信</div>
                <div className="mt-1.5 text-[#D6C9B1]">{site.contact.wechat}</div>
              </div>
              <div>
                <div className="field-key !text-[#7d7364]">放猎时间</div>
                <div className="mt-1.5 text-[#D6C9B1]">{site.service.openHours}</div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-10">
            <div className="grid grid-cols-2 gap-8 text-[13px]">
              <div>
                <div className="field-key !text-[#7d7364]">在馆</div>
                <ul className="mt-3 space-y-2.5">
                  {site.nav.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="text-[#C7BAA1] transition-colors duration-300 hover:text-[#E9D6A8]"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="field-key !text-[#7d7364]">条款</div>
                <ul className="mt-3 space-y-2.5">
                  <li>
                    <Link
                      href={site.legal.disclaimer.href}
                      className="text-[#C7BAA1] transition-colors duration-300 hover:text-[#E9D6A8]"
                    >
                      {site.legal.disclaimer.label}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={site.legal.terms.href}
                      className="text-[#C7BAA1] transition-colors duration-300 hover:text-[#E9D6A8]"
                    >
                      {site.legal.terms.label}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/#留言"
                      className="text-[#C7BAA1] transition-colors duration-300 hover:text-[#E9D6A8]"
                    >
                      馆内留言
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex items-center gap-3 text-[#7d7364]">
              <Ornament className="h-4 w-8" />
              <span className="font-mono text-[10px] uppercase tracking-[0.26em]">
                quiet stacks · open late
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-[#3a3128] bg-[#141110]">
        <div className="shell py-10">
          <div className="flex flex-col gap-5 md:flex-row md:gap-12">
            <div className="shrink-0">
              <div className="field-key !text-[#8a7f6d]">Disclaimer</div>
              <h3 className="mt-2 font-serif-cn text-[18px] font-semibold tracking-[0.1em] text-[#E9D6A8]">
                免责声明
              </h3>
            </div>
            <div className="max-w-[46rem]">
              <p className="font-serif-cn text-[14.5px] leading-[2] text-[#DCCFB6]">
                {site.disclaimerSummary}
              </p>
              <p className="mt-3 text-[12.5px] leading-[1.95] text-[#8f8574]">
                打赏对应的是「猎户与动物替你去检索、比对、整理」这件事所消耗的算力、网络与时间，
                不对应任何书籍文件、下载权限或版权授权。完整条款见{' '}
                <Link href={site.legal.disclaimer.href} className="text-[#C9A45C] underline underline-offset-4">
                  《免责声明》
                </Link>{' '}
                与{' '}
                <Link href={site.legal.terms.href} className="text-[#C9A45C] underline underline-offset-4">
                  《用户协议》
                </Link>
                。
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#2a241d]">
        <div className="shell flex flex-col gap-3 py-6 text-[11px] tracking-[0.06em] text-[#6f6454] sm:flex-row sm:items-center sm:justify-between">
          <span>© {year} {site.name}. 所有打赏以人民币计，以下单时的档位为准。</span>
          <span className="flex items-center gap-4">
            {site.icp ? (
              <a
                href="https://beian.miit.gov.cn"
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-[#A99C85]"
              >
                {site.icp}
              </a>
            ) : null}
            <span className="font-mono text-[10px] uppercase tracking-[0.22em]">
              next.js · twikoo · vercel / cloudbase
            </span>
          </span>
        </div>
      </div>
    </footer>
  );
}
