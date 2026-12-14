'use client';

import type { CSSProperties } from 'react';
import { Ornament } from './Icons';
import { useInView } from './useInView';

export function SectionHeading({
  kicker,
  title,
  lede,
  align = 'left',
  ornament = true,
  no,
}: {
  kicker: string;
  title: string;
  lede?: string;
  align?: 'left' | 'center';
  ornament?: boolean;
  no?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>({
    threshold: 0.25,
    rootMargin: '0px 0px -8% 0px',
  });
  const center = align === 'center';
  const delay = (ms: number): CSSProperties => ({ transitionDelay: `${ms}ms` });

  return (
    <div
      ref={ref}
      className={`section-heading ${center ? 'section-heading-center mx-auto max-w-[42rem] text-center' : 'max-w-[46rem]'} ${
        inView ? 'in' : ''
      }`}
    >
      <div className={`flex items-center gap-3.5 ${center ? 'justify-center' : ''}`}>
        {no ? (
          <span
            className="sh-anim font-mono text-[10px] tracking-[0.22em] text-brass"
            style={delay(0)}
          >
            § {no}
          </span>
        ) : null}
        <span className="sh-anim kicker" style={delay(no ? 70 : 0)}>
          {kicker}
        </span>
        {ornament && !center ? (
          <span
            className="sh-rule sh-anim h-px w-12 bg-gradient-to-r from-line-strong to-transparent"
            style={delay(120)}
            aria-hidden="true"
          />
        ) : null}
      </div>
      <h2
        className="sh-anim display mt-5 text-[clamp(1.55rem,1.2rem+1.3vw,2.2rem)] text-ink"
        style={delay(110)}
      >
        {title}
      </h2>
      {lede ? (
        <p className="sh-anim lede mt-5" style={delay(190)}>
          {lede}
        </p>
      ) : null}
      {center && ornament ? (
        <Ornament className="sh-anim mx-auto mt-7 h-5 w-11 text-brass/60" style={delay(260)} />
      ) : null}
    </div>
  );
}
