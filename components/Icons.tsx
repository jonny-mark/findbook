import type { SVGProps } from 'react';

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export function OpenBook(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <path d="M12 6.5c-1.8-1.4-4.4-2-7.2-2v13c2.8 0 5.4.6 7.2 2 1.8-1.4 4.4-2 7.2-2V4.5c-2.8 0-5.4.6-7.2 2Z" />
      <path d="M12 6.5v13" />
    </svg>
  );
}

export function Loupe(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.4 15.4 4.6 4.6" />
    </svg>
  );
}

export function Bookmark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <path d="M6 3.5h12v17l-6-4.2-6 4.2v-17Z" />
    </svg>
  );
}

export function Lamp(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <path d="M8.4 4h7.2l2.6 7H5.8L8.4 4Z" />
      <path d="M12 11v7.6" />
      <path d="M7.8 20h8.4" />
      <path d="M9.4 15h5.2" opacity="0.55" />
    </svg>
  );
}

export function ArrowRight(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export function Check(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <path d="m4.5 12.5 5 5 10-11" />
    </svg>
  );
}

export function Info(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5" />
      <path d="M12 7.6v.6" />
    </svg>
  );
}

/** 分隔用的小 ornament：一支翻开的书 */
export function Ornament({ className = '', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 20" className={className} aria-hidden="true" {...base} {...props}>
      <path d="M20 4.5c-3-2-6.5-2.6-9.5-2.4v13c3-.2 6.5.4 9.5 2.4 3-2 6.5-2.6 9.5-2.4v-13c-3-.2-6.5.4 9.5 2.4Z" />
      <path d="M20 4.5v13" />
      <path d="M4 10h3M33 10h3" />
    </svg>
  );
}

/** 一个小小的菱形，用来做书目之间的分隔符 */
export function Diamond({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-block h-[4px] w-[4px] rotate-45 bg-current ${className}`}
      aria-hidden="true"
    />
  );
}

/** 四角的黄铜细角标：像古籍影印本里的裁切标记 */
export function FrameCorners({
  className = '',
  size = 'h-4 w-4',
}: {
  className?: string;
  size?: string;
}) {
  const corners = [
    'left-0 top-0 border-l border-t',
    'right-0 top-0 border-r border-t',
    'bottom-0 left-0 border-b border-l',
    'bottom-0 right-0 border-b border-r',
  ];
  return (
    <span className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      {corners.map((corner) => (
        <span
          key={corner}
          className={`absolute ${corner} ${size} border-brass/45`}
        />
      ))}
    </span>
  );
}

export function ArrowUp(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" {...base} {...props}>
      <path d="M12 20V5" />
      <path d="m6 11 6-6 6 6" />
    </svg>
  );
}

