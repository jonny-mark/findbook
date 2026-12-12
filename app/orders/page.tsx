import type { Metadata } from 'next';
import Link from 'next/link';
import { OrderLookup } from '@/components/OrderLookup';
import { ArrowRight, Bookmark, Info } from '@/components/Icons';
import { site } from '@/data/site';

export const metadata: Metadata = {
  title: '我的委托',
  description: '凭订单号查询寻书进度、申请退款。',
};

export default function OrdersPage() {
  return (
    <div className="shell pb-24 pt-14 md:pt-20">
      <div className="flex items-center gap-4">
        <span className="kicker">Retrieve · 我的委托</span>
        <span className="h-px w-12 bg-line-strong" aria-hidden="true" />
      </div>

      <h1 className="display mt-6 max-w-[34rem] text-[clamp(1.9rem,1.4rem+2vw,2.8rem)] text-ink">
        那本书，找到了吗？
      </h1>
      <p className="lede mt-5 max-w-[38rem]">
        这里不用登录。拿订单号就能看到进度、查看留言、申请退款 —— 订单号就是你的钥匙。
      </p>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-start">
        <OrderLookup />

        <div className="space-y-4">
          <div className="rounded-sm border border-line bg-paper-soft/50 px-6 py-6">
            <div className="field-key">状态说明</div>
            <ul className="mt-4 space-y-3">
              {[
                ['待支付', '委托单已生成，还没付款，价格已锁定。'],
                ['已支付 · 正在找', '我在书架之间翻，通常 12 小时内给你第一次答复。'],
                ['已交付', '书和线索已经按你留的方式发给你了。'],
                ['待处理', '你申请了退款，我核对后原路退回。'],
                ['已退款', '款项已退回，1–3 个工作日到账。'],
              ].map(([label, text]) => (
                <li key={label} className="flex gap-3">
                  <span className="mt-[7px] block h-[3px] w-[3px] shrink-0 rounded-full bg-brass/70" />
                  <span className="text-[12px] leading-[1.85] text-ink-mute">
                    <span className="text-ink-soft">{label}</span>
                    <span className="mx-1.5 text-ink-faint">—</span>
                    {text}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-2.5 rounded-sm border border-dashed border-line-strong/70 bg-paper-soft/30 px-5 py-4">
            <Info className="mt-[2px] h-3.5 w-3.5 shrink-0 text-ink-faint" />
            <p className="text-[11.5px] leading-[1.85] text-ink-faint">
              订单号丢了？发邮件到 {site.contact.email}，写上你当时留的联系方式和书名，我帮你找回来。
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-sm border border-dashed border-line-strong/70 bg-paper-soft/30 px-5 py-4">
            <Bookmark className="mt-[2px] h-3.5 w-3.5 shrink-0 text-ink-faint" />
            <p className="text-[11.5px] leading-[1.85] text-ink-faint">
              常用链接可以收藏这一页；也可以直接把订单页存进书签。
            </p>
          </div>

          <Link href="/find" className="btn btn-ghost w-full">
            再委托一本
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
