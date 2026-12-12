import { PRICING, quoteFor, yuanLabel } from '@/lib/pricing';
import { Check } from './Icons';

const TIERS = [
  {
    range: '第 1 本',
    unit: '4.99',
    note: '一本书的起点价格',
    marks: ['一次委托内合并计算', '找不到全额退'],
  },
  {
    range: '第 2 – 5 本',
    unit: '3.99',
    note: '同一订单内，每本',
    marks: ['越往后越便宜', '可分批交付'],
  },
  {
    range: '第 6 本起',
    unit: '2.99',
    note: '同一订单内，每本',
    marks: ['适合整建书单', '按本结算，不打包'],
  },
];

/** 阶梯价目表：做成图书馆的「借书期限条」的样子 */
export function PriceTable({ compact = false }: { compact?: boolean }) {
  const example = quoteFor(3);
  const exampleFive = quoteFor(6);

  return (
    <div>
      <div className="overflow-hidden rounded-sm border border-line bg-paper-soft/60">
        <div className="flex items-center justify-between border-b border-line bg-paper-deep/50 px-6 py-3.5">
          <span className="field-key">寻书费用 · 按本计价</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
            CNY · per book
          </span>
        </div>

        <div className="divide-y divide-line/80">
          {TIERS.map((tier, index) => (
            <div
              key={tier.range}
              className="flex items-center justify-between gap-5 px-6 py-5"
            >
              <div className="flex min-w-0 items-baseline gap-5">
                <span className="font-mono text-[10px] tracking-[0.2em] text-ink-faint">
                  0{index + 1}
                </span>
                <div className="min-w-0">
                  <div className="font-serif-cn text-[16px] font-semibold tracking-[0.06em] text-ink">
                    {tier.range}
                  </div>
                  <div className="mt-1 text-[12px] text-ink-mute">{tier.note}</div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                    {tier.marks.map((mark) => (
                      <span
                        key={mark}
                        className="flex items-center gap-1.5 text-[11px] text-ink-faint"
                      >
                        <Check className="h-3 w-3 shrink-0 text-olive/80" />
                        {mark}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <div className="flex items-baseline justify-end gap-0.5 text-brass-dark">
                  <span className="font-serif-cn text-[14px]">¥</span>
                  <span className="font-serif-cn text-[26px] font-semibold leading-none tracking-[-0.01em]">
                    {tier.unit}
                  </span>
                </div>
                <div className="mt-1.5 text-[11px] tracking-[0.06em] text-ink-mute">/ 本</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {!compact ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-sm border border-dashed border-line-strong/80 bg-paper-soft/40 px-5 py-4">
            <div className="field-key">举个例子</div>
            <p className="mt-2 text-[13px] leading-[1.9] text-ink-soft">
              委托 3 本：{yuanLabel(499)} + {yuanLabel(399)} × 2 ={' '}
              <span className="font-semibold text-brass-dark">{yuanLabel(example.total)}</span>
            </p>
          </div>
          <div className="rounded-sm border border-dashed border-line-strong/80 bg-paper-soft/40 px-5 py-4">
            <div className="field-key">再举个例子</div>
            <p className="mt-2 text-[13px] leading-[1.9] text-ink-soft">
              委托 6 本：{yuanLabel(499)} + {yuanLabel(399)} × 4 + {yuanLabel(299)} ={' '}
              <span className="font-semibold text-brass-dark">{yuanLabel(exampleFive.total)}</span>
            </p>
          </div>
        </div>
      ) : null}

      <p className="mt-5 text-[12px] leading-[1.9] text-ink-faint">
        同一订单内最多 {PRICING.maxBooks} 本；价格在下单时锁定，之后即便调价也不影响已下的订单。
        费用为寻书劳务费，不含任何书款 —— 详见页脚免责声明。
      </p>
    </div>
  );
}
