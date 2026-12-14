import { isAdminRequest } from '@/lib/adminAuth';
import { fail, json, readBody } from '@/lib/http';
import { getPaymentSettings, savePaymentSettings, toSafeSettings } from '@/lib/settings';
import { payAvailability } from '@/lib/pay/config';

export const dynamic = 'force-dynamic';

/** 支付模块配置：只读「有没有配」，密钥原文永不出服务端 */
export async function GET(req: Request) {
  if (!isAdminRequest(req)) return fail('未登录', 401);
  const settings = await getPaymentSettings();
  return json({
    settings: toSafeSettings(settings),
    availability: await payAvailability(),
  });
}

export async function PUT(req: Request) {
  if (!isAdminRequest(req)) return fail('未登录', 401);
  try {
    const body = await readBody(req);
    const saved = await savePaymentSettings({
      alipay: body.alipay as never,
      wechat: body.wechat as never,
    });
    return json({ settings: toSafeSettings(saved), availability: await payAvailability() });
  } catch (error) {
    console.error('[admin] 保存支付配置失败', error);
    return fail('保存失败', 500);
  }
}
