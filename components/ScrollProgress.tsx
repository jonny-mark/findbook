'use client';

import { useEffect, useRef } from 'react';

/** 页顶的一条黄铜细线：读到哪儿，亮到哪儿。 */
export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0;
      bar.style.transform = `scaleX(${progress})`;
      bar.style.opacity = progress > 0.004 ? '1' : '0';
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px]" aria-hidden="true">
      <div
        ref={barRef}
        className="h-full origin-left opacity-0 transition-opacity duration-500"
        style={{
          transform: 'scaleX(0)',
          background:
            'linear-gradient(90deg, rgba(169,120,47,.75), rgba(226,183,105,.95) 55%, rgba(169,120,47,.75))',
          boxShadow: '0 0 12px rgba(201,154,78,.55)',
        }}
      />
    </div>
  );
}
