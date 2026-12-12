import type { Metadata } from 'next';
import { AdminPanel } from '@/components/AdminPanel';

export const metadata: Metadata = {
  title: '后台 · 订单与退款',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="shell pb-24 pt-14 md:pt-20">
      <div className="flex items-center gap-4">
        <span className="kicker">Back office</span>
        <span className="h-px w-10 bg-line-strong" aria-hidden="true" />
      </div>
      <h1 className="display mt-6 text-[clamp(1.8rem,1.35rem+1.8vw,2.5rem)] text-ink">
        柜台后面
      </h1>
      <p className="lede mt-4 max-w-[36rem]">
        这里看委托、处理退款、标记交付。读者看到的状态会立刻跟着变。
      </p>

      <div className="mt-11">
        <AdminPanel />
      </div>
    </div>
  );
}
