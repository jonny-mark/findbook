import type { Metadata } from 'next';
import Link from 'next/link';
import { BookCover } from '@/components/BookCover';
import { HuntProgress, OrdersAutoRefresh } from '@/components/HuntProgress';
import { StatusPill } from '@/components/StatusPill';
import { ArrowRight, Bookmark, Info, Lamp, OpenBook } from '@/components/Icons';
import { animalById } from '@/lib/animals';
import { listUserOrders, resolveHunt } from '@/lib/orders';
import { currentUserId } from '@/lib/user';
import { getSearchHistory } from '@/lib/history';
import { formatDateTime } from '@/lib/format';
import type { Order } from '@/lib/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '我的搜索记录',
  description: '近三个月的搜索、动物搜索状态与下载入口。',
};

const THREE_MONTHS_LABEL = '仅展示近三个月的记录';

export default async function OrdersPage() {
  const userId = await currentUserId();
  const raw = userId ? await listUserOrders(userId, 3) : [];
  const orders: Order[] = await Promise.all(raw.map((order) => resolveHunt(order)));
  const searched = await getSearchHistory(userId);
  const hasSearching = orders.some((order) => order.status === 'searching');

  return (
    <div className="shell pb-24 pt-12 md:pt-16">
      <OrdersAutoRefresh active={hasSearching} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="kicker">Search records · 我的搜索记录</span>
          <span className="h-px w-10 bg-line-strong" aria-hidden="true" />
          <Lamp className="h-4 w-4 text-brass/70" />
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">
          {THREE_MONTHS_LABEL}
        </span>
      </div>

      <h1 className="display mt-6 text-[clamp(1.8rem,1.35rem+1.8vw,2.5rem)] text-ink">
        {orders.length ? '你的搜索都在这儿' : '还没有搜索'}
      </h1>
      <p className="lede mt-4 max-w-[38rem]">
        {orders.length
          ? '这笔浏览器记着你——不用登录，也不用密码。动物跑到哪儿了、猎物什么时候过期，都在下面。'
          : '说出想要的那本书，先做一次免费的初步搜索；确认之后再决定要不要打赏放猎。'}
      </p>

      {searched.length ? (
        <div className="mt-8 flex flex-wrap items-center gap-2 rounded-sm border border-line/80 bg-paper-soft/40 px-4 py-3">
          <span className="field-key">最近搜过</span>
          {searched.slice(0, 8).map((item) => (
            <Link
              key={`${item.q}-${item.at}`}
              href="/search"
              className="rounded-full border border-line/80 bg-paper/60 px-3 py-1 text-[11.5px] text-ink-mute transition-colors hover:border-brass/50 hover:text-brass-dark"
            >
              {item.q}
            </Link>
          ))}
          <Link href="/search" className="ml-auto font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint hover:text-brass-dark">
            再搜一次 →
          </Link>
        </div>
      ) : null}

      {orders.length === 0 ? (
        <div className="mt-11 grid gap-5 sm:grid-cols-2">
          <div className="catalog rounded-sm px-7 pb-7 pt-8">
            <OpenBook className="h-6 w-6 text-brass/70" />
            <h2 className="mt-5 font-serif-cn text-[17px] font-semibold text-ink">从一条线索开始</h2>
            <p className="mt-2.5 text-[12.5px] leading-[1.9] text-ink-mute">
              书名、书号、作者，或者只是一句记忆里的描述。初步搜索免费，看到书再决定。
            </p>
            <Link href="/search" className="btn btn-primary mt-5 w-full">
              开始搜索
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="rounded-sm border border-dashed border-line-strong/70 bg-paper-soft/40 px-7 pb-7 pt-8">
            <Bookmark className="h-6 w-6 text-ink-faint" />
            <h2 className="mt-5 font-serif-cn text-[17px] font-semibold text-ink">换过浏览器？</h2>
            <p className="mt-2.5 text-[12.5px] leading-[1.9] text-ink-mute">
              搜索记录绑在这台浏览器上。换了设备就看不到了，好在搜索编号本身能当钥匙——
              直接打开
              <span className="mx-1 font-mono text-[11px] text-ink-soft">/orders/搜索编号</span>
              也能进来。
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-10 space-y-4">
          {orders.map((order) => {
            const animal = animalById(order.animal);
            return (
              <article key={order.orderNo} className="catalog lift rounded-sm px-5 pb-5 pt-6 md:px-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <StatusPill status={order.status} />
                    <span className="font-mono text-[11px] tracking-[0.1em] text-ink-faint">
                      {order.orderNo}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] tracking-[0.1em] text-ink-faint">
                    {formatDateTime(order.createdAt)}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-5">
                  <div className="w-[64px] shrink-0">
                    <BookCover book={order.book} compact />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-serif-cn text-[16px] font-semibold leading-snug text-ink">
                      {order.book.title}
                    </h2>
                    <p className="mt-1 text-[12px] text-ink-mute">
                      {(order.book.authors || []).join(' · ') || '佚名'}
                    </p>
                    <p className="mt-1.5 font-mono text-[10.5px] tracking-[0.08em] text-ink-faint">
                      {animal.name} · {animal.rangeKm}km · ¥{(order.amount / 100).toFixed(2)}
                    </p>

                    {order.status === 'searching' && order.hunt ? (
                      <div className="mt-3 max-w-[26rem]">
                        <HuntProgress
                          startedAt={order.hunt.startedAt}
                          endsAt={order.hunt.endsAt}
                          label={`${animal.name}正在方圆 ${animal.rangeKm} 公里内搜索`}
                        />
                      </div>
                    ) : null}

                    {order.status === 'delivered' && order.hunt?.download ? (
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <a
                          href={`/api/download/${order.hunt.download.token}`}
                          className="btn btn-primary !px-4 !py-2 !text-[12px]"
                          download
                        >
                          下载寻书档案
                        </a>
                        <span className="font-mono text-[10px] tracking-[0.08em] text-ink-faint">
                          有效期至{' '}
                          {formatDateTime(order.hunt.download.expiresAt)}
                        </span>
                      </div>
                    ) : null}

                    {order.status === 'after_sales' ? (
                      <p className="mt-2.5 flex items-center gap-1.5 text-[11.5px] text-wine">
                        <Info className="h-3 w-3" />
                        猎户正在看你的售后说明，去沟通页等回复
                      </p>
                    ) : null}

                    {order.status === 'refunded' ? (
                      <p className="mt-2.5 text-[11.5px] text-wine">
                        已斥责动物并归还打赏金，1–3 个工作日到账
                      </p>
                    ) : null}
                  </div>

                  <div className="flex w-full flex-col gap-2 sm:w-auto sm:items-end">
                    <Link
                      href={`/orders/${order.orderNo}`}
                      className="btn btn-ghost !px-4 !py-2 !text-[12.5px]"
                    >
                      查看详情
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    {order.status === 'after_sales' ? (
                      <Link
                        href={`/orders/${order.orderNo}/after-sales`}
                        className="text-center font-mono text-[10.5px] uppercase tracking-[0.16em] text-brass-dark underline decoration-brass/40 underline-offset-4"
                      >
                        售后沟通
                      </Link>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-12 flex items-start gap-2.5 rounded-sm border border-dashed border-line-strong/70 bg-paper-soft/30 px-5 py-4">
        <Info className="mt-[2px] h-3.5 w-3.5 shrink-0 text-ink-faint" />
        <p className="text-[11.5px] leading-[1.85] text-ink-faint">
          我们只用一枚匿名 cookie 记住「还是你」，不收集手机号、不建画像。所以换浏览器或清缓存后就看不到列表了，
          搜索编号仍可单独打开对应页面。
        </p>
      </div>
    </div>
  );
}
