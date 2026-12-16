import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookCover } from '@/components/BookCover';
import { HuntProgress } from '@/components/HuntProgress';
import { OrderActions } from '@/components/OrderActions';
import { StatusPill } from '@/components/StatusPill';
import { AnimalGlyph } from '@/components/AnimalFamily';
import { ArrowRight, Info, Lamp } from '@/components/Icons';
import { animalById } from '@/lib/animals';
import { loadOrderResolved } from '@/lib/orders';
import { DELIVERY } from '@/lib/delivery';
import { formatDateTime } from '@/lib/format';
import { maskContactLine } from '@/lib/user';
import { yuanLabel } from '@/lib/money';
import { normalizeOrderNo } from '@/lib/util';
import { STATUS_LABEL, TIMELINE_LABEL } from '@/lib/status';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '搜索详情',
  robots: { index: false, follow: false },
};

export default async function OrderDetailPage({ params }: { params: Promise<{ no: string }> }) {
  const { no } = await params;
  const orderNo = normalizeOrderNo(decodeURIComponent(no));
  const order = await loadOrderResolved(orderNo);
  if (!order) notFound();

  const animal = animalById(order.animal);
  const delivered = order.status === 'delivered';
  const expired =
    order.hunt?.download?.expiresAt
      ? new Date(order.hunt.download.expiresAt).getTime() < Date.now()
      : false;

  return (
    <div className="shell pb-24 pt-12 md:pt-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="kicker">Record · 搜索详情</span>
          <span className="h-px w-10 bg-line-strong" aria-hidden="true" />
          <Lamp className="h-4 w-4 text-brass/70" />
        </div>
        <StatusPill status={order.status} />
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display max-w-[36rem] text-[clamp(1.55rem,1.25rem+1.3vw,2.1rem)] leading-tight text-ink">
          {STATUS_LABEL[order.status]}
        </h1>
        <span className="select-all font-mono text-[13px] tracking-[0.14em] text-ink-mute">
          {order.orderNo}
        </span>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-start">
        <div className="space-y-5">
          {/* 书目 */}
          <div className="catalog rounded-sm px-6 pb-6 pt-7 md:px-7">
            <div className="field-key">这次要找的书</div>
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
                  {order.book.publisher ? (
                    <div className="flex gap-1.5">
                      <dt className="text-ink-faint">出版社</dt>
                      <dd>{order.book.publisher}</dd>
                    </div>
                  ) : null}
                  {order.book.isbn ? (
                    <div className="flex gap-1.5">
                      <dt className="text-ink-faint">ISBN</dt>
                      <dd className="font-mono">{order.book.isbn}</dd>
                    </div>
                  ) : null}
                  <div className="flex gap-1.5">
                    <dt className="text-ink-faint">打赏</dt>
                    <dd>{yuanLabel(order.amount)}</dd>
                  </div>
                </dl>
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

          {/* 动物状态 */}
          <div className="rounded-sm border border-line bg-paper-soft/50 px-6 py-6">
            <div className="flex items-center justify-between">
              <div className="field-key">猎户派出的伙计</div>
              <span className="font-mono text-[10px] tracking-[0.14em] text-ink-faint">
                {animal.rangeKm}km · 嗅觉 {animal.smell} · {animal.minutes}min
              </span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <span
                className="flex h-11 w-11 items-center justify-center rounded-full"
                style={{ background: `${animal.palette.body}1a`, color: animal.palette.shade }}
              >
                <AnimalGlyph animal={animal.id} className="h-7 w-7" />
              </span>
              <div>
                <div className="font-serif-cn text-[15px] font-semibold text-ink">{animal.name}</div>
                <div className="font-mono text-[10px] tracking-[0.1em] text-ink-faint">
                  {order.hunt?.outcome === 'found'
                    ? '已叼着猎物回归'
                    : order.hunt?.outcome === 'failed'
                      ? '空手而归'
                      : '搜索中'}
                </div>
              </div>
            </div>

            {order.status === 'searching' && order.hunt ? (
              <div className="mt-5">
                <HuntProgress
                  startedAt={order.hunt.startedAt}
                  endsAt={order.hunt.endsAt}
                  label={`正在方圆 ${animal.rangeKm} 公里内搜索`}
                />
              </div>
            ) : null}

            {order.hunt?.resolvedAt ? (
              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
                归返时间 · {formatDateTime(order.hunt.resolvedAt)}
              </p>
            ) : null}

            {delivered && order.hunt?.download ? (
              <div className="mt-5 rounded-sm border border-olive/25 bg-olive/[0.05] px-4 py-3.5">
                <div className="text-[12.5px] font-semibold text-olive">
                  {order.hunt.fileKind === 'public-domain'
                    ? '公有领域全本 · 可以直接保存'
                    : '寻书档案 · 书目信息与合法渠道'}
                </div>
                <p className="mt-1.5 text-[11.5px] leading-[1.85] text-ink-mute">
                  {expired
                    ? '已经过期了。可以申请售后，让猎户重新交付。'
                    : `到期时间：${formatDateTime(order.hunt.download.expiresAt)}；文件在服务器保留 ${DELIVERY.retentionDays} 天后清理。`}
                </p>
                {order.hunt.fileBytes ? (
                  <p className="mt-1 font-mono text-[10px] tracking-[0.1em] text-ink-faint">
                    {order.hunt.fileLabel || '交付物'} ·{' '}
                    {order.hunt.fileBytes > 1024 * 1024
                      ? `${(order.hunt.fileBytes / 1024 / 1024).toFixed(1)} MB`
                      : `${(order.hunt.fileBytes / 1024).toFixed(1)} KB`}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* 时间轴 */}
          <div className="catalog rounded-sm px-6 pb-7 pt-7 md:px-7">
            <div className="field-key">进度 · Timeline</div>
            <ol className="mt-5 space-y-5">
              {order.timeline.map((entry, index) => (
                <li key={`${entry.at}-${index}`} className="relative flex gap-4">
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
                      <span className="font-serif-cn text-[13px] font-semibold text-ink-soft">
                        {TIMELINE_LABEL[entry.type] || entry.type}
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.08em] text-ink-faint">
                        {formatDateTime(entry.at)}
                      </span>
                    </div>
                    {entry.note ? (
                      <p className="mt-1 text-[11.5px] leading-[1.8] text-ink-mute">{entry.note}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="space-y-5 lg:sticky lg:top-[96px]">
          <OrderActions
            orderNo={order.orderNo}
            status={order.status}
            downloadToken={order.hunt?.download?.token}
            downloadExpiresAt={order.hunt?.download?.expiresAt}
            fileLabel={order.hunt?.fileKind === 'public-domain' ? '公有领域全本' : undefined}
          />

          <div className="catalog rounded-sm px-6 pb-6 pt-7">
            <div className="field-key">联系与凭证</div>
            <dl className="mt-4 space-y-2.5 text-[12px]">
              <div className="flex justify-between gap-4">
                <dt className="text-ink-mute">联系方式</dt>
                <dd className="font-mono text-ink-soft">{maskContactLine(order.contact)}</dd>
              </div>
              {order.payment ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-mute">打赏方式</dt>
                  <dd className="text-ink-soft">
                    {order.payment.provider === 'alipay'
                      ? '支付宝'
                      : order.payment.provider === 'wechat'
                        ? '微信支付'
                        : order.payment.provider === 'demo'
                          ? '演示沙箱'
                          : '人工确认'}
                  </dd>
                </div>
              ) : null}
              {order.payment?.paidAt ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-mute">打赏时间</dt>
                  <dd className="text-ink-soft">{formatDateTime(order.payment.paidAt)}</dd>
                </div>
              ) : null}
              {order.agreement?.at ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-mute">已同意条款</dt>
                  <dd className="text-ink-soft">
                    <Link
                      href="/legal/disclaimer"
                      className="underline decoration-line underline-offset-4 hover:text-brass-dark"
                    >
                      免责声明
                    </Link>
                    <span className="mx-1 text-ink-faint">/</span>
                    <Link
                      href="/legal/terms"
                      className="underline decoration-line underline-offset-4 hover:text-brass-dark"
                    >
                      用户协议
                    </Link>
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>

          {order.refund ? (
            <div className="rounded-sm border border-wine/20 bg-wine/[0.04] px-5 py-4">
              <div className="field-key">赏金退回记录</div>
              <p className="mt-2 text-[12px] leading-[1.85] text-ink-soft">{order.refund.reason}</p>
              <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
                {yuanLabel(order.refund.amount)} · {formatDateTime(order.refund.at)}
              </p>
            </div>
          ) : null}

          <div className="flex items-start gap-2.5 rounded-sm border border-dashed border-line-strong/70 bg-paper-soft/30 px-5 py-4">
            <Info className="mt-[2px] h-3.5 w-3.5 shrink-0 text-ink-faint" />
            <p className="text-[11.5px] leading-[1.85] text-ink-faint">
              搜索编号就是钥匙，别公开分享。有任何问题：先看售后沟通，再直接写邮件给猎户。
            </p>
          </div>

          <Link href="/orders" className="btn btn-ghost w-full">
            回到我的搜索记录
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
