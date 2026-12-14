'use client';

import { useEffect, useState } from 'react';
import { useInView } from './useInView';

/**
 * 数字在视线里慢慢长出来。
 * 传入非数字（比如「找不到」）时原样显示。
 */
export function CountUp({ value, className = '' }: { value: string; className?: string }) {
  const numeric = Number(value);
  const isNumber = value.trim() !== '' && Number.isFinite(numeric);
  const { ref, inView } = useInView<HTMLSpanElement>({ threshold: 0.5 });
  // 服务端先渲染最终值：没有 JS、或被搜索引擎抓取时，数字也是对的。
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!isNumber || !inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }

    const decimals = value.includes('.') ? value.split('.')[1].length : 0;
    const duration = 1500;
    let frame = 0;
    let start = 0;

    const step = (now: number) => {
      if (!start) start = now;
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay((numeric * eased).toFixed(decimals));
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      } else {
        setDisplay(value);
      }
    };

    setDisplay((0).toFixed(decimals));
    frame = requestAnimationFrame(step);
    return () => {
      if (frame) cancelAnimationFrame(frame);
    };
  }, [inView, isNumber, numeric, value]);

  return (
    <span ref={ref} className={className} aria-label={value}>
      {display}
    </span>
  );
}
