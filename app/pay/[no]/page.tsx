import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookCover } from '@/components/BookCover';
import { PayPanel } from '@/components/PayPanel';
import { StatusPill } from '@/components/StatusPill';
import { AnimalGlyph } from '@/components/AnimalFamily';
import { ArrowRight, Lamp } from '@/components/Icons';
import { animalById } from '@/lib/animals';
import { findOrder } from '@/lib/orders';
import { payAvailability } from '@/lib/pay/config';
import { yuanLabel } from '@/lib/money';
import { normalizeOrderNo } from '@/lib/util';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '打赏并放猎',
  robots: { index: false, follow: false },
};

export default async function PayPage({ params }: { params: Promise<{ no: string }> }) {
  const { no } = await params;
  const orderNo = normalizeOrderNo(decodeURIComponent(no));
  const order = await findOrder(orderNo);
  if (!order) notFound();

  const availability = await payAvailability();
  const animal = animalById(order.animal);
  const pending = order.status === 'awaiting_tip';

  return (
    <div className="shell pb-24 pt-12 md:pt-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="kicker">Dispatch · 放猎</span>
          <span className="h-px w-10 bg-line-strong" aria-hidden="true" />
          <Lamp className="h-4 w-4 text-brass/70" />
        </div>
        <StatusPill status={order.status} />
      </div>

      <h1 className="display mt-6 text-[clamp(1.7rem,1.3rem+1.6vw,2.4rem)] text-ink">
        {pending ? '打赏到账，猎户就出门' : '这条搜索记录已经处理过了'}
      </h1>
      <p className="lede mt-4 max-w-[38rem]">
        {pending
          ? '打赏之后动物立刻出发。搜索编号请留好——回来之后凭它下载猎物、申请售后。'
          : '可以在记录页看它跑到哪儿了。'}
      </p>

      <div className="mt-11 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div className="space-y-5">
          <div className="catalog rounded-sm px-6 pb-7 pt-7 md:px-7">
            <div className="field-key">搜索内容</div>
            <div className="mt-4 flex gap-5">
              <div className="w-[84px] shrink-0">
                <BookCover book={order.book} compact />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-serif-cn text-[17px] font-semibold leading-snug text-ink">
                  {order.book.title}
                </h2>
                <p className="mt-1.5 text-[12.5px] text-ink-mute">
                  {(order.book.authors || []).join(' · ') || '佚名'}
                </p>
                <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[11.5px] text-ink-mute">
                  <div className="flex gap-1.5">
                    <dt className="text-ink-faint">出版社</dt>
                    <dd>{order.book.publisher || '—'}</dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="text-ink-faint">ISBN</dt>
                    <dd className="font-mono">{order.book.isbn || '—'}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-full"
                  style={{ background: `${animal.palette.body}1a`, color: animal.palette.shade }}
                >
                  <AnimalGlyph animal={animal.id} className="h-6 w-6" />
                </span>
                <div>
                  <div className="font-serif-cn text-[14px] font-semibold text-ink">{animal.name}</div>
                  <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint">
                    {animal.rangeKm}km · {animal.minutes}min
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="field-key">打赏</div>
                <div className="mt-1 font-serif-cn text-[19px] font-semibold text-ink">
                  {yuanLabel(order.amount)}
                </div>
              </div>
            </div>

            {order.message ? (
              <div className="mt-5 rounded-sm border border-line bg-paper-deep/30 px-4 py-3.5">
                <div className="field-key">支付前留言</div>
                <p className="mt-2 whitespace-pre-wrap text-[12.5px] leading-[1.9] text-ink-soft">
                  {order.message}
                </p>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-line bg-paper-soft/50 px-5 py-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
              搜索编号 · 请留好
            </span>
            <span className="select-all font-mono text-[13px] tracking-[0.12em] text-ink">
              {order.orderNo}
            </span>
          </div>
        </div>

        <div className="lg:sticky lg:top-[96px]">
          {pending ? (
            <PayPanel
              orderNo={order.orderNo}
              amount={order.amount}
              alipayEnabled={availability.alipay}
              wechatEnabled={availability.wechat}
              demo={availability.demo}
            />
          ) : (
            <div className="catalog rounded-sm px-7 py-8">
              <div className="field-key">搜索状态</div>
              <div className="mt-3">
                <StatusPill status={order.status} />
              </div>
              <p className="mt-4 text-[13px] leading-[1.9] text-ink-mute">
                这条搜索记录已经打过赏，不需要重复支付。
              </p>
              <Link href={`/orders/${order.orderNo}`} className="btn btn-primary mt-6 w-full">
                看看它跑到哪儿了
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          <p className="mt-5 text-[11.5px] leading-[1.85] text-ink-faint">
            打赏后如果改变主意：搜索还在进行时可以「放弃搜索」，赏金退回；猎物已经叼回来之后可以申请售后，由猎户审核。
          </p>
        </div>
      </div>
    </div>
  );
}
