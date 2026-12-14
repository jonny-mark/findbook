import { getPaymentSettings } from '../settings';
import type { WechatCfg } from './wechat';

/**
 * 支付通道解析：
 *   1. 后台「支付模块配置」里保存的密钥优先
 *   2. 其次读环境变量
 *   3. 都没有 → 非生产环境自动开演示沙箱
 */
export interface PayAvailability {
  alipay: boolean;
  wechat: boolean;
  demo: boolean;
  mode: 'live' | 'demo' | 'unconfigured';
}

function env(key: string): string {
  return (process.env[key] || '').trim();
}

export async function resolveAlipay(): Promise<{
  appId: string;
  privateKey: string;
  publicKey: string;
  gateway: string;
} | null> {
  const settings = await getPaymentSettings();
  const appId = settings.alipay.appId || env('ALIPAY_APP_ID');
  const privateKey = settings.alipay.privateKey || env('ALIPAY_PRIVATE_KEY');
  const publicKey = settings.alipay.publicKey || env('ALIPAY_PUBLIC_KEY');
  const gateway =
    settings.alipay.gateway || env('ALIPAY_GATEWAY') || 'https://openapi.alipay.com/gateway.do';
  if (!appId || !privateKey || !publicKey) return null;
  return { appId, privateKey, publicKey, gateway };
}

export async function resolveWechat(): Promise<WechatCfg | null> {
  const settings = await getPaymentSettings();
  const mchId = settings.wechat.mchId || env('WECHAT_MCH_ID');
  const appId = settings.wechat.appId || env('WECHAT_APP_ID');
  const serialNo = settings.wechat.serialNo || env('WECHAT_MCH_SERIAL_NO');
  const privateKey = settings.wechat.privateKey || env('WECHAT_MCH_PRIVATE_KEY');
  const apiV3Key = settings.wechat.apiV3Key || env('WECHAT_API_V3_KEY');
  const platformPublicKey = settings.wechat.platformPublicKey || env('WECHAT_PLATFORM_PUBLIC_KEY');
  if (!mchId || !appId || !serialNo || !privateKey || !apiV3Key) return null;
  return {
    mchId,
    appId,
    serialNo,
    privateKey,
    apiV3Key,
    platformPublicKey,
    base: 'https://api.mch.weixin.qq.com',
  };
}

export async function payAvailability(): Promise<PayAvailability> {
  const alipay = Boolean(await resolveAlipay());
  const wechat = Boolean(await resolveWechat());
  const live = alipay || wechat;
  const demoFlag = env('PAYMENT_DEMO');
  const demo =
    demoFlag === 'true' || (!live && (demoFlag !== 'false' || process.env.NODE_ENV !== 'production'));
  return { alipay, wechat, demo, mode: live ? 'live' : demo ? 'demo' : 'unconfigured' };
}
