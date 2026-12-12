/**
 * 支付通道配置与可用性判断。
 *
 * 真实收款需要商户资质：
 *   支付宝：ALIPAY_APP_ID / ALIPAY_PRIVATE_KEY / ALIPAY_PUBLIC_KEY
 *   微信  ：WECHAT_MCH_ID / WECHAT_APP_ID / WECHAT_MCH_SERIAL_NO /
 *           WECHAT_MCH_PRIVATE_KEY / WECHAT_API_V3_KEY / WECHAT_PLATFORM_PUBLIC_KEY
 *
 * 没配密钥时自动进入「演示沙箱」：页面仍走完整的下单 → 支付 → 退款流程，
 * 只是付款按钮变成模拟确认，方便你先看产品、后接资质。
 */
export type PayMode = 'live' | 'demo' | 'unconfigured';

export interface PayConfig {
  alipay: boolean;
  wechat: boolean;
  /** 演示沙箱是否可用 */
  demo: boolean;
  mode: PayMode;
}

function env(key: string): string {
  return (process.env[key] || '').trim();
}

export function payConfig(): PayConfig {
  const alipay = Boolean(env('ALIPAY_APP_ID') && env('ALIPAY_PRIVATE_KEY') && env('ALIPAY_PUBLIC_KEY'));
  const wechat = Boolean(
    env('WECHAT_MCH_ID') &&
      env('WECHAT_APP_ID') &&
      env('WECHAT_MCH_SERIAL_NO') &&
      env('WECHAT_MCH_PRIVATE_KEY') &&
      env('WECHAT_API_V3_KEY'),
  );
  const live = alipay || wechat;
  const demoFlag = env('PAYMENT_DEMO');
  const demo =
    demoFlag === 'true' || (!live && (demoFlag !== 'false' || process.env.NODE_ENV !== 'production'));

  return { alipay, wechat, demo, mode: live ? 'live' : demo ? 'demo' : 'unconfigured' };
}

export function alipayConfig() {
  const appId = env('ALIPAY_APP_ID');
  const privateKey = env('ALIPAY_PRIVATE_KEY');
  const publicKey = env('ALIPAY_PUBLIC_KEY');
  if (!appId || !privateKey || !publicKey) return null;
  return {
    appId,
    privateKey,
    publicKey,
    gateway: env('ALIPAY_GATEWAY') || 'https://openapi.alipay.com/gateway.do',
  };
}

export function wechatConfig() {
  const mchId = env('WECHAT_MCH_ID');
  const appId = env('WECHAT_APP_ID');
  const serialNo = env('WECHAT_MCH_SERIAL_NO');
  const privateKey = env('WECHAT_MCH_PRIVATE_KEY');
  const apiV3Key = env('WECHAT_API_V3_KEY');
  if (!mchId || !appId || !serialNo || !privateKey || !apiV3Key) return null;
  return {
    mchId,
    appId,
    serialNo,
    privateKey,
    apiV3Key,
    platformPublicKey: env('WECHAT_PLATFORM_PUBLIC_KEY'),
    base: 'https://api.mch.weixin.qq.com',
  };
}
