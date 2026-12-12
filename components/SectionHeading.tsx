import { Ornament } from './Icons';

export function SectionHeading({
  kicker,
  title,
  lede,
  align = 'left',
  ornament = true,
}: {
  kicker: string;
  title: string;
  lede?: string;
  align?: 'left' | 'center';
  ornament?: boolean;
}) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-[42rem] text-center' : 'max-w-[46rem]'}>
      <div
        className={`flex items-center gap-4 ${align === 'center' ? 'justify-center' : ''}`}
      >
        <span className="kicker">{kicker}</span>
        {ornament ? <span className="h-px w-10 bg-paper-edge" aria-hidden="true" /> : null}
      </div>
      <h2 className="display mt-5 text-[clamp(1.55rem,1.2rem+1.3vw,2.2rem)] text-ink">{title}</h2>
      {lede ? <p className="lede mt-5">{lede}</p> : null}
      {align === 'center' && ornament ? (
        <Ornament className="mx-auto mt-7 h-5 w-11 text-brass/60" />
      ) : null}
    </div>
  );
}
