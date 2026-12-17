import { json } from '@/lib/http';
import { getStore } from '@/lib/store';
import { payAvailability } from '@/lib/pay/config';

export const dynamic = 'force-dynamic';

/** 健康检查：部署平台探活用，也方便一眼看清当前配置 */
export async function GET() {
  try {
    const pay = await payAvailability();
    return json({
      ok: true,
      site: 'lamp-and-shelf',
      time: new Date().toISOString(),
      store: getStore().kind,
      payment: pay,
      twikoo: Boolean(
        process.env.NEXT_PUBLIC_TWIKOO_ENV_ID || process.env.NEXT_PUBLIC_TWIKOO_ENDPOINT,
      ),
      hunt: {
        timeScale: Number(process.env.HUNT_TIME_SCALE || 1),
        successRate: Number(process.env.HUNT_SUCCESS_RATE || 0.88),
      },
      delivery: {
        mode: process.env.DISTRIBUTION_MODE || 'dossier',
        retentionDays: Number(process.env.FILE_RETENTION_DAYS || 7),
        downloadHours: Number(process.env.DOWNLOAD_TTL_HOURS || 24),
      },
    });
  } catch (error) {
    console.error('[health] 配置检查失败', error);
    return json(
      {
        ok: false,
        site: 'lamp-and-shelf',
        time: new Date().toISOString(),
        error: error instanceof Error ? error.message : String(error),
        config: {
          orderStore: (process.env.ORDER_STORE || '').trim() || 'file',
          upstashUrlConfigured: Boolean(process.env.UPSTASH_REDIS_REST_URL),
          upstashTokenConfigured: Boolean(process.env.UPSTASH_REDIS_REST_TOKEN),
        },
      },
      { status: 500, headers: { 'cache-control': 'no-store' } },
    );
  }
}
