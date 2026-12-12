import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OrderActions } from '@/components/OrderActions';
import { OrderSummary } from '@/components/OrderSummary';
import { StatusPill } from '@/components/StatusPill';
import { ArrowRight, Info, Lamp } from '@/components/Icons';
import { findOrder } from '@/lib/orders';
import { STATUS_LABEL } from '@/lib/status';
import { formatDateTime, maskContact } from '@/lib/format';
import { normalizeOrderNo } from '@/lib/util';
import { site } from '@/data/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '委托详情',
  robots: { index: false, follow: false },
};

const TIMELINE_LABEL: Record<string, string> = {
  created: '提交委托',
  paid: '支付成功',
  delivered: '已交付',
  refund_requested: '申请退款 · 待处理',
  refunded: '已退款',
  refund_rejected: '退款未通过',
  cancelled: '订单已取消',
};

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: { no: string };
  searchParams: { paid?: string };
}) {
  const orderNo = normalizeOrderNo(decodeURIComponent(params.no));
  const order = await findOrder(orderNo);
  if (!order) notFound();

  const justPaid = searchParams.paid === '1';
  const contact = maskContact(order.contact);

  return (
    <div className="shell pb-24 pt-12 md:pt-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="kicker">Order</span>
          <span className="h-px w-10 bg-line-strong" aria-hidden="true" />
          <Lamp className="h-4 w-4 text-brass/70" />
        </div>
        <StatusPill status={order.status} />
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-[clamp(1.6rem,1.25rem+1.4vw,2.2rem)] text-ink">
          {STATUS_LABEL[order.status]}
        </h1>
        <span className="select-all font-mono text-[13px] tracking-[0.14em] text-ink-mute">
          {order.orderNo}
        </span>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-start">
        <div className="space-y-6">
          <OrderSummary order={order} />

          {order.deliveryNote ? (
            <div className="rounded-sm border border-olive/25 bg-olive/[0.05] px-6 py-5">
              <div className="field-key">交付说明</div>
              <p className="mt-2.5 whitespace-pre-wrap text-[13px] leading-[1.9] text-ink-soft">
                {order.deliveryNote}
              </p>
            </div>
          ) : null}

          {/* 时间轴 */}
          <div className="catalog rounded-sm px-6 pb-7 pt-8 md:px-8">
            <div className="field-key">进度 · Timeline</div>
            <ol className="mt-6 space-y-5">
              {order.timeline.map((entry, index) => (
                <li key={`${entry.at}-${index}`} className="relative flex gap-4 pl-1">
                  <span className="relative flex w-3 shrink-0 justify-center">
                    <span
                      className={`mt-[5px] block h-[7px] w-[7px] rounded-full ${
                        index === order.timeline.length - 1
                          ? 'bg-brass ring-4 ring-brass/12'
                          : 'bg-line-strong'
                      }`}
                    />
                    {index < order.timeline.length - 1 ? (
                      <span className="absolute top-[16px] h-full w-px bg-line" />
                    ) : null}
                  </span>
                  <div className="min-w-0 flex-1 pb-1">
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      <span className="font-serif-cn text-[13.5px] font-semibold text-ink-soft">
                        {TIMELINE_LABEL[entry.type] || entry.type}
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.1em] text-ink-faint">
                        {formatDateTime(entry.at)}
                      </span>
                    </div>
                    {entry.note ? (
                      <p className="mt-1 text-[12px] leading-[1.8] text-ink-mute">{entry.note}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {order.refund ? (
            <div className="rounded-sm border border-wine/20 bg-wine/[0.04] px-6 py-5">
              <div className="field-key">退款申请</div>
              <p className="mt-2.5 text-[12.5px] leading-[1.9] text-ink-soft">{order.refund.reason}</p>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                申请于 {formatDateTime(order.refund.requestedAt)} ·{' '}
                {order.refund.status === 'pending'
                  ? '待处理'
                  : order.refund.status === 'approved'
                    ? '已通过'
                    : '未通过'}
              </p>
              {order.refund.note ? (
                <p className="mt-2 text-[12px] leading-[1.8] text-ink-mute">回复：{order.refund.note}</p>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="space-y-6 lg:sticky lg:top-[96px]">
          <OrderActions orderNo={order.orderNo} status={order.status} justPaid={justPaid} />

          <div className="catalog rounded-sm px-6 pb-6 pt-7">
            <div className="field-key">联系信息</div>
            <div className="mt-4 space-y-2.5 text-[12.5px]">
              <div className="flex justify-between gap-4">
                <span className="text-ink-mute">联系方式</span>
                <span className="font-mono text-ink-soft">{contact}</span>
              </div>
              {order.payment ? (
                <>
                  <div className="flex justify-between gap-4">
                    <span className="text-ink-mute">支付方式</span>
                    <span className="text-ink-soft">
                      {order.payment.provider === 'alipay'
                        ? '支付宝'
                        : order.payment.provider === 'wechat'
                          ? '微信支付'
                          : order.payment.provider === 'demo'
                            ? '演示沙箱'
                            : '人工确认'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-ink-mute">支付时间</span>
                    <span className="text-ink-soft">
                      {order.payment.paidAt ? formatDateTime(order.payment.paidAt) : '—'}
                    </span>
                  </div>
                </>
              ) : null}
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-sm border border-dashed border-line-strong/70 bg-paper-soft/30 px-5 py-4">
            <Info className="mt-[2px] h-3.5 w-3.5 shrink-0 text-ink-faint" />
            <p className="text-[11.5px] leading-[1.85] text-ink-faint">
              订单号就是钥匙，别公开分享。有事发邮件到 {site.contact.email}。
            </p>
          </div>

          <Link href="/orders" className="btn btn-ghost w-full">
            查另一笔委托
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
