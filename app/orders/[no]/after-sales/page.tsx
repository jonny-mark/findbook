import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AfterSalesChat } from '@/components/AfterSalesChat';
import { BookCover } from '@/components/BookCover';
import { StatusPill } from '@/components/StatusPill';
import { ArrowRight, Lamp } from '@/components/Icons';
import { loadOrderResolved } from '@/lib/orders';
import { formatDateTime } from '@/lib/format';
import { normalizeOrderNo } from '@/lib/util';
import { yuanLabel } from '@/lib/money';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '售后沟通',
  robots: { index: false, follow: false },
};

export default async function AfterSalesPage({ params }: { params: Promise<{ no: string }> }) {
  const { no } = await params;
  const orderNo = normalizeOrderNo(decodeURIComponent(no));
  const order = await loadOrderResolved(orderNo);
  if (!order) notFound();
  if (!order.afterSales) {
    return (
      <div className="shell pb-24 pt-16">
        <div className="catalog mx-auto max-w-[30rem] rounded-sm px-7 py-9 text-center">
          <Lamp className="mx-auto h-6 w-6 text-brass/70" />
          <h1 className="mt-5 font-serif-cn text-[19px] font-semibold text-ink">还没有售后会话</h1>
          <p className="mt-2.5 text-[12.5px] leading-[1.9] text-ink-mute">
            这条搜索记录目前是「{order.status === 'delivered' ? '已叼着猎物回归' : '进行中'}」。
            如果对交付物不满意，可以在记录页发起售后。
          </p>
          <Link href={`/orders/${order.orderNo}`} className="btn btn-primary mt-6 w-full">
            回到搜索详情
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const closed = order.afterSales.status !== 'pending';

  return (
    <div className="shell pb-24 pt-12 md:pt-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="kicker">After-sales · 售后沟通</span>
          <span className="h-px w-10 bg-line-strong" aria-hidden="true" />
          <Lamp className="h-4 w-4 text-brass/70" />
        </div>
        <StatusPill status={order.status} />
      </div>

      <h1 className="display mt-6 text-[clamp(1.6rem,1.25rem+1.5vw,2.2rem)] text-ink">
        和猎户把话说清楚
      </h1>
      <p className="lede mt-4 max-w-[38rem]">
        这里的每一句猎户都会看到。留个微信，他能直接找到你；不方便也没关系，在这儿说也一样。
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
        <aside className="space-y-4">
          <div className="catalog rounded-sm px-5 pb-5 pt-6">
            <div className="field-key">争议的这本书</div>
            <div className="mt-4 flex gap-4">
              <div className="w-[60px] shrink-0">
                <BookCover book={order.book} compact />
              </div>
              <div className="min-w-0">
                <div className="font-serif-cn text-[14.5px] font-semibold leading-snug text-ink">
                  {order.book.title}
                </div>
                <div className="mt-1 text-[11.5px] text-ink-mute">
                  {(order.book.authors || []).join(' · ') || '佚名'}
                </div>
                <div className="mt-1.5 font-mono text-[10px] tracking-[0.1em] text-ink-faint">
                  {yuanLabel(order.amount)} · {formatDateTime(order.createdAt)}
                </div>
              </div>
            </div>
            <div className="mt-4 border-t border-line/70 pt-3">
              <div className="field-key">最初的不满意</div>
              <p className="mt-1.5 text-[11.5px] leading-[1.85] text-ink-soft">{order.afterSales.reason}</p>
            </div>
          </div>

          <div className="rounded-sm border border-line bg-paper-soft/50 px-5 py-4">
            <div className="field-key">进度</div>
            <ul className="mt-3 space-y-2 text-[11.5px] leading-[1.8] text-ink-mute">
              <li>· 提交售后 · {formatDateTime(order.afterSales.openedAt)}</li>
              <li>
                · 当前：
                {order.afterSales.status === 'pending'
                  ? '猎户审核中'
                  : order.afterSales.status === 'refunded'
                    ? '已退款'
                    : '已驳回'}
              </li>
              {order.afterSales.handledAt ? (
                <li>· 处理时间 · {formatDateTime(order.afterSales.handledAt)}</li>
              ) : null}
            </ul>
          </div>

          <Link href={`/orders/${order.orderNo}`} className="btn btn-ghost w-full !py-2.5 !text-[12.5px]">
            回到搜索详情
          </Link>
        </aside>

        <div>
          <AfterSalesChat
            orderNo={order.orderNo}
            messages={order.afterSales.messages}
            status={order.afterSales.status}
            closed={closed}
          />
        </div>
      </div>
    </div>
  );
}
