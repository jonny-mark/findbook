'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from './Icons';

/** 页脚的回顶按钮：滚过一屏才出现。 */
export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="回到顶部"
      className={`group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#8f8574] transition-all duration-500 hover:text-[#E9D6A8] ${
        visible ? 'opacity-100' : 'pointer-events-none translate-y-1 opacity-0'
      }`}
    >
      回到顶部
      <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#4a4034] transition-all duration-500 group-hover:-translate-y-0.5 group-hover:border-[#c9a45c]/60">
        <ArrowUp className="h-3 w-3" />
      </span>
    </button>
  );
}
