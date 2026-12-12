import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PayPanel } from '@/components/PayPanel';
import { OrderSummary } from '@/components/OrderSummary';
import { StatusPill } from '@/components/StatusPill';
import { ArrowRight, Lamp } from '@/components/Icons';
import { findOrder } from '@/lib/orders';
import { payConfig } from '@/lib/pay/config';
import { normalizeOrderNo } from '@/lib/util';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '支付寻书费用',
  robots: { index: false, follow: false },
};

export default async function PayPage({ params }: { params: { no: string } }) {
  const orderNo = normalizeOrderNo(decodeURIComponent(params.no));
  const order = await findOrder(orderNo);
  if (!order) notFound();

  const config = payConfig();

  return (
    <div className="shell pb-24 pt-12 md:pt-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="kicker">Checkout</span>
          <span className="h-px w-10 bg-line-strong" aria-hidden="true" />
          <Lamp className="h-4 w-4 text-brass/70" />
        </div>
        <StatusPill status={order.status} />
      </div>

      <h1 className="display mt-6 text-[clamp(1.7rem,1.3rem+1.6vw,2.4rem)] text-ink">
        {order.status === 'pending_payment' ? '就差付款这一步了' : '这笔委托已经在处理中'}
      </h1>
      <p className="lede mt-4 max-w-[36rem]">
        {order.status === 'pending_payment'
          ? '付完款我就开始翻书架。订单号请留好，随时可以回来查看进度或申请退款。'
          : '你可以在订单页查看详细进度。'}
      </p>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div className="space-y-6">
          <OrderSummary order={order} />
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-line bg-paper-soft/50 px-5 py-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
              订单号 · 请留好
            </span>
            <span className="select-all font-mono text-[13px] tracking-[0.12em] text-ink">
              {order.orderNo}
            </span>
          </div>
        </div>

        <div className="lg:sticky lg:top-[96px]">
          {order.status === 'pending_payment' ? (
            <PayPanel
              orderNo={order.orderNo}
              amount={order.amount}
              alipayEnabled={config.alipay}
              wechatEnabled={config.wechat}
              demo={config.demo}
            />
          ) : (
            <div className="catalog rounded-sm px-7 py-8">
              <div className="field-key">订单状态</div>
              <div className="mt-3 flex items-center gap-3">
                <StatusPill status={order.status} />
              </div>
              <p className="mt-4 text-[13px] leading-[1.9] text-ink-mute">
                这笔委托已经付过款，不需要重复支付。
              </p>
              <Link href={`/orders/${order.orderNo}`} className="btn btn-primary mt-6 w-full">
                查看委托进度
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          <p className="mt-5 text-[11.5px] leading-[1.85] text-ink-faint">
            付完款后如果改变主意，可以在这笔订单里申请退款，状态会变成「待处理」，我核对后原路退回。
          </p>
        </div>
      </div>
    </div>
  );
}
