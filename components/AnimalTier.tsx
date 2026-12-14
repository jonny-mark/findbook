'use client';

import { ANIMALS, type AnimalProfile } from '@/lib/animals';
import { AnimalGlyph } from './AnimalFamily';
import { yuanLabel } from '@/lib/money';
import { Check } from './Icons';

/** 一只伙计的档案卡：范围、嗅觉、能力、用时 */
export function AnimalTierCard({
  animal,
  selected = false,
  onSelect,
  compact = false,
}: {
  animal: AnimalProfile;
  selected?: boolean;
  onSelect?: (id: AnimalProfile['id']) => void;
  compact?: boolean;
}) {
  const interactive = Boolean(onSelect);
  const Tag = interactive ? 'button' : 'div';

  return (
    <Tag
      {...(interactive ? { type: 'button' as const, onClick: () => onSelect?.(animal.id) } : {})}
      aria-pressed={interactive ? selected : undefined}
      className={`relative flex h-full w-full flex-col rounded-sm border px-6 pb-6 pt-7 text-left transition-all duration-500 ${
        selected
          ? 'border-brass/60 bg-brass/[0.07] shadow-card'
          : 'border-line bg-paper-soft/55 hover:border-line-strong'
      } ${interactive ? 'cursor-pointer hover:-translate-y-[3px]' : ''}`}
    >
      {selected ? (
        <span className="absolute right-5 top-5 flex h-5 w-5 items-center justify-center rounded-full bg-brass text-paper-soft">
          <Check className="h-3 w-3" />
        </span>
      ) : null}

      <div className="flex items-start gap-4">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
          style={{ background: `${animal.palette.body}1a`, color: animal.palette.shade }}
        >
          <AnimalGlyph animal={animal.id} className="h-8 w-8" />
        </span>
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-faint">
            {animal.latin}
          </div>
          <h3 className="mt-1.5 font-serif-cn text-[18px] font-semibold tracking-[0.06em] text-ink">
            {animal.name}
          </h3>
        </div>
      </div>

      <div className="mt-5 flex items-baseline gap-1 text-brass-dark">
        <span className="font-serif-cn text-[15px]">¥</span>
        <span className="font-serif-cn text-[30px] font-semibold leading-none tracking-[-0.01em]">
          {(animal.price / 100).toFixed(2)}
        </span>
        <span className="ml-1 text-[11.5px] text-ink-mute">打赏</span>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line/80 pt-4">
        <div>
          <dt className="field-key">搜索范围</dt>
          <dd className="mt-1 text-[13px] text-ink-soft">方圆 {animal.rangeKm} 公里</dd>
        </div>
        <div>
          <dt className="field-key">嗅觉敏感度</dt>
          <dd className="mt-1 flex items-center gap-2 text-[13px] text-ink-soft">
            {animal.smell}
            <span className="flex gap-[2px]">
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  className="block h-[3px] w-[10px] rounded-full"
                  style={{
                    background: i < Math.round(animal.smell / 12) ? animal.palette.body : '#e0d5c0',
                  }}
                />
              ))}
            </span>
          </dd>
        </div>
        <div>
          <dt className="field-key">搜索能力</dt>
          <dd className="mt-1 text-[13px] text-ink-soft">{animal.ability}</dd>
        </div>
        <div>
          <dt className="field-key">预计用时</dt>
          <dd className="mt-1 text-[13px] text-ink-soft">{animal.minutes} 分钟</dd>
        </div>
      </dl>

      {!compact ? (
        <p className="mt-4 text-[12px] leading-[1.9] text-ink-mute">{animal.blurb}</p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5">
        {animal.traits.map((trait) => (
          <span key={trait} className="text-[11px] text-ink-faint">
            · {trait}
          </span>
        ))}
      </div>
    </Tag>
  );
}

/** 打赏页用的紧凑选择行：一行看清伙计、范围、嗅觉、用时与价格 */
export function AnimalPickerRow({
  animal,
  selected,
  onSelect,
}: {
  animal: AnimalProfile;
  selected: boolean;
  onSelect: (id: AnimalProfile['id']) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(animal.id)}
      aria-pressed={selected}
      className={`flex w-full items-center gap-4 rounded-sm border px-4 py-3.5 text-left transition-all duration-300 ${
        selected
          ? 'border-brass/60 bg-brass/[0.07]'
          : 'border-line bg-paper-soft/50 hover:border-line-strong'
      }`}
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
        style={{ background: `${animal.palette.body}1a`, color: animal.palette.shade }}
      >
        <AnimalGlyph animal={animal.id} className="h-6 w-6" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block font-serif-cn text-[15px] font-semibold tracking-[0.04em] text-ink">
          {animal.name}
        </span>
        <span className="mt-0.5 block font-mono text-[9.5px] uppercase tracking-[0.18em] text-ink-faint">
          {animal.latin}
        </span>
        <span className="mt-1 block text-[11px] leading-snug text-ink-mute sm:hidden">
          方圆 {animal.rangeKm}km · 嗅觉 {animal.smell} · {animal.minutes} 分钟
        </span>
      </span>

      <span className="hidden shrink-0 text-right font-mono text-[10.5px] leading-[1.7] text-ink-faint sm:block">
        方圆 {animal.rangeKm} 公里
        <br />
        嗅觉 {animal.smell} · {animal.ability} · {animal.minutes} 分钟
      </span>

      <span className="flex shrink-0 items-baseline gap-0.5 text-brass-dark">
        <span className="font-serif-cn text-[13px]">¥</span>
        <span className="font-serif-cn text-[20px] font-semibold leading-none">
          {(animal.price / 100).toFixed(2)}
        </span>
      </span>

      <span
        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border ${
          selected ? 'border-brass bg-brass text-paper-soft' : 'border-line-strong text-transparent'
        }`}
      >
        <Check className="h-3 w-3" />
      </span>
    </button>
  );
}

export function AnimalTierGrid({ note = true }: { note?: boolean }) {
  return (
    <div>
      <div className="grid gap-5 lg:grid-cols-3">
        {ANIMALS.map((animal) => (
          <AnimalTierCard key={animal.id} animal={animal} />
        ))}
      </div>
      {note ? (
        <p className="mt-5 text-[12px] leading-[1.9] text-ink-faint">
          打赏对应的是搜索本身消耗的算力、网络与时间，不对应任何书籍文件。搜索失败全额退还赏金；
          猎物叼回来之后如果对交付物不满意，可以申请售后，由猎户审核。
        </p>
      ) : null}
    </div>
  );
}

export { yuanLabel };
