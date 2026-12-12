import { json } from '@/lib/http';
import { getStore } from '@/lib/store';
import { payConfig } from '@/lib/pay/config';

export const dynamic = 'force-dynamic';

/** 健康检查：部署平台（CloudBase Run / Vercel）可以用来探活 */
export async function GET() {
  const pay = payConfig();
  return json({
    ok: true,
    site: 'lamp-and-shelf',
    time: new Date().toISOString(),
    store: getStore().kind,
    payment: { mode: pay.mode, alipay: pay.alipay, wechat: pay.wechat, demo: pay.demo },
    twikoo: Boolean(process.env.NEXT_PUBLIC_TWIKOO_ENV_ID || process.env.NEXT_PUBLIC_TWIKOO_ENDPOINT),
  });
}
