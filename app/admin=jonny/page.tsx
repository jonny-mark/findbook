import type { Metadata } from 'next';
import { AdminConsole } from '@/components/AdminConsole';
import { AdminLogin } from '@/components/AdminLogin';
import { isAdmin } from '@/lib/adminAuth';
import { Lamp } from '@/components/Icons';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '猎户小屋',
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminPage() {
  const authed = await isAdmin();

  return (
    <div className="shell pb-24 pt-12 md:pt-16">
      <div className="flex items-center gap-4">
        <span className="kicker">Back office · 猎户小屋</span>
        <span className="h-px w-10 bg-line-strong" aria-hidden="true" />
        <Lamp className="h-4 w-4 text-brass/70" />
      </div>

      {authed ? (
        <>
          <h1 className="display mt-6 text-[clamp(1.7rem,1.3rem+1.6vw,2.3rem)] text-ink">
            柜台后面
          </h1>
          <p className="lede mt-4 max-w-[38rem]">
            打赏记录、售后对话、支付通道，都在这一页里。
          </p>
          <div className="mt-10">
            <AdminConsole />
          </div>
        </>
      ) : (
        <div className="mt-14">
          <AdminLogin />
        </div>
      )}
    </div>
  );
}
