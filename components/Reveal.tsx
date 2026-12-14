'use client';

import { type ReactNode } from 'react';
import { useInView } from './useInView';

type RevealVariant = 'rise' | 'blur' | 'zoom' | 'fade';

/** 滚动进入视口时浮上来。变体用来控制「轻」的层次，不改变布局。 */
export function Reveal({
  children,
  delay = 0,
  className = '',
  as: Tag = 'div',
  variant = 'rise',
  threshold = 0.12,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'section' | 'li' | 'article' | 'span';
  variant?: RevealVariant;
  threshold?: number;
}) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold });
  const variantClass = variant === 'rise' ? '' : `reveal-${variant}`;

  return (
    <Tag
      ref={ref as never}
      className={`reveal ${variantClass} ${inView ? 'in' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
