'use client';

import { useEffect, useRef } from 'react';

/**
 * 跟着鼠标走的一小片台灯光。
 * 只在有精确指针、且用户没有开启「减少动态效果」时生效。
 */
export function HeroSpotlight({ className = '' }: { className?: string }) {
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const glow = glowRef.current;
    const host = glow?.parentElement;
    if (!glow || !host) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let frame = 0;
    let targetX = 62;
    let targetY = 40;
    let currentX = targetX;
    let currentY = targetY;

    const tick = () => {
      frame = 0;
      currentX += (targetX - currentX) * 0.1;
      currentY += (targetY - currentY) * 0.1;
      glow.style.setProperty('--mx', `${currentX}%`);
      glow.style.setProperty('--my', `${currentY}%`);
      if (Math.abs(targetX - currentX) > 0.15 || Math.abs(targetY - currentY) > 0.15) {
        frame = requestAnimationFrame(tick);
      }
    };

    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width) * 100;
      targetY = ((event.clientY - rect.top) / rect.height) * 100;
      glow.style.opacity = '1';
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      glow.style.opacity = '0';
    };

    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    return () => {
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 ${className}`}
      style={{
        background:
          'radial-gradient(440px circle at var(--mx, 62%) var(--my, 40%), rgba(216, 174, 94, 0.17), rgba(216, 174, 94, 0.05) 46%, transparent 72%)',
      }}
    />
  );
}
