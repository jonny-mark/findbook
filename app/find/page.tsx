import type { Metadata } from 'next';
import Link from 'next/link';
import { OrderForm } from '@/components/OrderForm';
import { ArrowRight, Lamp } from '@/components/Icons';
import { site } from '@/data/site';

export const metadata: Metadata = {
  title: '委托寻书',
  description: '填一张委托单，告诉我你要找的书。按本计价，找不到全额退。',
};

export default function FindPage() {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[320px] bg-[radial-gradient(80%_100%_at_50%_0%,rgba(255,252,244,.95),transparent_70%)]" />

      <div className="shell relative pb-24 pt-14 md:pt-20">
        <div className="flex items-center gap-4">
          <span className="kicker">Commission · 委托单</span>
          <span className="h-px w-12 bg-line-strong" aria-hidden="true" />
          <Lamp className="h-4 w-4 text-brass/70" />
        </div>

        <h1 className="display mt-6 max-w-[38rem] text-[clamp(2rem,1.4rem+2.4vw,3.1rem)] text-ink">
          把它交给我，<br />
          你只负责说清楚它长什么样。
        </h1>
        <p className="lede mt-6 max-w-[40rem]">
          填完这张单子，你会看到精确的报价；付款前还有一段留言框，可以交代任何细节。
          付款之后如果改变主意，随时可以在订单页申请退款。
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 text-[12px] text-ink-mute">
          <span>· {site.service.openHours}</span>
          <span>· {site.service.capacity}</span>
          <span>· 找不到，全额退</span>
        </div>

        <div className="mt-14 border-t border-paper-edge/80 pt-14">
          <OrderForm />
        </div>

        <div className="mt-20 flex flex-wrap items-center justify-between gap-5 border-t border-paper-edge/80 pt-8">
          <p className="max-w-[32rem] text-[12.5px] leading-[1.9] text-ink-mute">
            不放心先付钱？可以先在
            <Link href="/#留言" className="mx-1 text-brass-dark underline decoration-brass/40 underline-offset-4">
              馆内留言
            </Link>
            问一句，或者在首页看看别人找到过什么。
          </p>
          <Link href="/orders" className="btn btn-ghost !py-3">
            我下过单了
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
