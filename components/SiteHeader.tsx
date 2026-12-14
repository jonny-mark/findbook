'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { site } from '@/data/site';

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href.startsWith('/#')) return false;
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'border-b border-paper-edge/80 bg-paper/[0.93] backdrop-blur-md supports-[backdrop-filter]:bg-paper/[0.82]'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="shell flex h-[74px] items-center justify-between gap-6">
        <Link href="/" className="group flex items-center gap-3" aria-label={`${site.name} 首页`}>
          <span className="seal h-9 w-9 text-[15px] font-semibold transition-transform duration-500 group-hover:-rotate-3">
            寻
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-serif-cn text-[17px] font-semibold tracking-[0.14em] text-ink">
              {site.name}
            </span>
            <span className="mt-[7px] font-mono text-[9px] uppercase tracking-[0.34em] text-ink-faint">
              {site.nameEn}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`link-quiet text-[13.5px] tracking-[0.08em] ${
                isActive(item.href) ? 'text-brass-dark' : ''
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
            <span className="relative flex h-[6px] w-[6px]">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-olive opacity-60" />
              <span className="relative inline-flex h-[6px] w-[6px] rounded-full bg-olive" />
            </span>
            猎户在
          </span>
          <Link href="/search" className="btn btn-primary !px-5 !py-2.5 !text-[13px]">
            说出我要找的书
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-paper-edge text-ink-soft md:hidden"
          aria-label={menuOpen ? '关闭菜单' : '打开菜单'}
          aria-expanded={menuOpen}
        >
          <span className="relative block h-[10px] w-[18px]">
            <span
              className={`absolute left-0 block h-px w-full bg-current transition-all duration-300 ${
                menuOpen ? 'top-[5px] rotate-45' : 'top-0'
              }`}
            />
            <span
              className={`absolute left-0 block h-px w-full bg-current transition-all duration-300 ${
                menuOpen ? 'top-[5px] -rotate-45' : 'top-[9px]'
              }`}
            />
          </span>
        </button>
      </div>

      <div
        className={`overflow-hidden border-t border-paper-edge/60 bg-paper/95 backdrop-blur-md transition-[max-height,opacity] duration-500 md:hidden ${
          menuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="shell flex flex-col py-3">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="border-b border-paper-edge/50 py-3.5 text-[14px] tracking-[0.08em] text-ink-soft last:border-none"
            >
              {item.label}
            </Link>
          ))}
          <Link href="/search" className="btn btn-primary mt-4 mb-2">
            说出我要找的书
          </Link>
        </div>
      </div>
    </header>
  );
}
