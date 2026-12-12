import { yuanLabel } from '@/lib/pricing';
import { formatDateTime } from '@/lib/format';
import type { Order } from '@/lib/types';

/** 委托内容 + 报价明细，支付页与订单页共用 */
export function OrderSummary({ order, showQuote = true }: { order: Order; showQuote?: boolean }) {
  return (
    <div className="catalog rounded-sm px-6 pb-7 pt-8 md:px-8">
      <div className="flex items-center justify-between">
        <span className="field-key">委托内容</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
          {order.items.length} 本
        </span>
      </div>

      <div className="mt-5 divide-y divide-line/70">
        {order.items.map((item, index) => (
          <div key={index} className="flex gap-4 py-4 first:pt-0">
            <span className="mt-[3px] font-mono text-[10px] tracking-[0.14em] text-brass">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-serif-cn text-[15px] font-semibold leading-snug text-ink">
                {item.title || item.isbn || item.author || item.hint || '（未命名）'}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-ink-mute">
                {item.title && item.isbn ? <span>ISBN {item.isbn}</span> : null}
                {!item.title && item.isbn ? null : item.author ? <span>{item.author}</span> : null}
              </div>
              {item.hint ? (
                <p className="mt-2 border-l border-line pl-3 text-[11.5px] leading-[1.8] text-ink-faint">
                  {item.hint}
                </p>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      {showQuote ? (
        <>
          <div className="mt-2 space-y-2 border-t border-line pt-5">
            {order.quote.groups.map((group) => (
              <div key={group.label} className="flex items-center justify-between text-[12px]">
                <span className="text-ink-mute">
                  {group.label}
                  <span className="ml-1.5 font-mono text-[10.5px] text-ink-faint">×{group.qty}</span>
                </span>
                <span className="font-mono text-ink-soft">{yuanLabel(group.subtotal)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
            <span className="text-[12.5px] text-ink-soft">寻书费用合计</span>
            <span className="font-serif-cn text-[20px] font-semibold text-ink">
              {yuanLabel(order.amount)}
            </span>
          </div>
        </>
      ) : null}

      {order.message ? (
        <div className="mt-6 rounded-sm border border-line bg-paper-deep/30 px-4 py-3.5">
          <div className="field-key">支付前留言</div>
          <p className="mt-2 whitespace-pre-wrap text-[12.5px] leading-[1.9] text-ink-soft">
            {order.message}
          </p>
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1.5 border-t border-line/70 pt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
        <span>下单 {formatDateTime(order.createdAt)}</span>
        <span>订单号 {order.orderNo}</span>
      </div>
    </div>
  );
}
