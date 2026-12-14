import { getDocStore } from './docstore';

export interface AlipaySettings {
  appId: string;
  privateKey: string;
  publicKey: string;
  gateway: string;
}

export interface WechatSettings {
  mchId: string;
  appId: string;
  serialNo: string;
  privateKey: string;
  apiV3Key: string;
  platformPublicKey: string;
}

export interface PaymentSettings {
  alipay: AlipaySettings;
  wechat: WechatSettings;
  updatedAt?: string;
}

const NS = 'settings';
const ID = 'payment';

const EMPTY: PaymentSettings = {
  alipay: {
    appId: '',
    privateKey: '',
    publicKey: '',
    gateway: 'https://openapi.alipay.com/gateway.do',
  },
  wechat: {
    mchId: '',
    appId: '',
    serialNo: '',
    privateKey: '',
    apiV3Key: '',
    platformPublicKey: '',
  },
};

/** 后台里保存的支付配置；没保存过就是空壳 */
export async function getPaymentSettings(): Promise<PaymentSettings> {
  const saved = await getDocStore().get<PaymentSettings>(NS, ID);
  if (!saved) return { ...EMPTY };
  return {
    alipay: { ...EMPTY.alipay, ...saved.alipay },
    wechat: { ...EMPTY.wechat, ...saved.wechat },
    updatedAt: saved.updatedAt,
  };
}

/**
 * 保存：空字符串表示「保持原值」，'__CLEAR__' 表示清空。
 * 这样后台页面不需要每次把私钥明文回填到浏览器里。
 */
export async function savePaymentSettings(input: Partial<PaymentSettings>): Promise<PaymentSettings> {
  const current = await getPaymentSettings();
  const mergeKey = (next: string | undefined, prev: string): string => {
    if (next === undefined) return prev;
    if (next === '__CLEAR__') return '';
    if (next.trim() === '') return prev;
    return next.trim();
  };

  const next: PaymentSettings = {
    alipay: {
      appId: mergeKey(input.alipay?.appId, current.alipay.appId),
      privateKey: mergeKey(input.alipay?.privateKey, current.alipay.privateKey),
      publicKey: mergeKey(input.alipay?.publicKey, current.alipay.publicKey),
      gateway:
        (input.alipay?.gateway || current.alipay.gateway || EMPTY.alipay.gateway).trim(),
    },
    wechat: {
      mchId: mergeKey(input.wechat?.mchId, current.wechat.mchId),
      appId: mergeKey(input.wechat?.appId, current.wechat.appId),
      serialNo: mergeKey(input.wechat?.serialNo, current.wechat.serialNo),
      privateKey: mergeKey(input.wechat?.privateKey, current.wechat.privateKey),
      apiV3Key: mergeKey(input.wechat?.apiV3Key, current.wechat.apiV3Key),
      platformPublicKey: mergeKey(input.wechat?.platformPublicKey, current.wechat.platformPublicKey),
    },
    updatedAt: new Date().toISOString(),
  };

  await getDocStore().put(NS, ID, next);
  return next;
}

/** 只回「有没有配 / 尾号」，永远不把密钥原文发给浏览器 */
export function maskSecret(value: string): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (trimmed.length <= 6) return '••••';
  return `••••${trimmed.slice(-4)}`;
}

export interface SafePaymentSettings {
  alipay: {
    appId: string;
    gateway: string;
    hasPrivateKey: boolean;
    hasPublicKey: boolean;
    privateKeyTail: string;
    publicKeyTail: string;
    ready: boolean;
  };
  wechat: {
    mchId: string;
    appId: string;
    serialNo: string;
    hasPrivateKey: boolean;
    hasApiV3Key: boolean;
    hasPlatformPublicKey: boolean;
    privateKeyTail: string;
    ready: boolean;
  };
  updatedAt?: string;
  source: 'admin' | 'env' | 'mixed';
}

export function toSafeSettings(settings: PaymentSettings): SafePaymentSettings {
  const envAlipay = Boolean(
    process.env.ALIPAY_APP_ID && process.env.ALIPAY_PRIVATE_KEY && process.env.ALIPAY_PUBLIC_KEY,
  );
  const envWechat = Boolean(
    process.env.WECHAT_MCH_ID &&
      process.env.WECHAT_APP_ID &&
      process.env.WECHAT_MCH_SERIAL_NO &&
      process.env.WECHAT_MCH_PRIVATE_KEY &&
      process.env.WECHAT_API_V3_KEY,
  );
  const adminAlipay = Boolean(
    settings.alipay.appId && settings.alipay.privateKey && settings.alipay.publicKey,
  );
  const adminWechat = Boolean(
    settings.wechat.mchId &&
      settings.wechat.appId &&
      settings.wechat.serialNo &&
      settings.wechat.privateKey &&
      settings.wechat.apiV3Key,
  );

  return {
    alipay: {
      appId: settings.alipay.appId || process.env.ALIPAY_APP_ID || '',
      gateway: settings.alipay.gateway || 'https://openapi.alipay.com/gateway.do',
      hasPrivateKey: Boolean(settings.alipay.privateKey || process.env.ALIPAY_PRIVATE_KEY),
      hasPublicKey: Boolean(settings.alipay.publicKey || process.env.ALIPAY_PUBLIC_KEY),
      privateKeyTail: maskSecret(settings.alipay.privateKey || process.env.ALIPAY_PRIVATE_KEY || ''),
      publicKeyTail: maskSecret(settings.alipay.publicKey || process.env.ALIPAY_PUBLIC_KEY || ''),
      ready: adminAlipay || envAlipay,
    },
    wechat: {
      mchId: settings.wechat.mchId || process.env.WECHAT_MCH_ID || '',
      appId: settings.wechat.appId || process.env.WECHAT_APP_ID || '',
      serialNo: settings.wechat.serialNo || process.env.WECHAT_MCH_SERIAL_NO || '',
      hasPrivateKey: Boolean(settings.wechat.privateKey || process.env.WECHAT_MCH_PRIVATE_KEY),
      hasApiV3Key: Boolean(settings.wechat.apiV3Key || process.env.WECHAT_API_V3_KEY),
      hasPlatformPublicKey: Boolean(
        settings.wechat.platformPublicKey || process.env.WECHAT_PLATFORM_PUBLIC_KEY,
      ),
      privateKeyTail: maskSecret(
        settings.wechat.privateKey || process.env.WECHAT_MCH_PRIVATE_KEY || '',
      ),
      ready: adminWechat || envWechat,
    },
    updatedAt: settings.updatedAt,
    source:
      adminAlipay && adminWechat ? 'admin' : envAlipay || envWechat ? 'env' : adminAlipay ? 'mixed' : 'env',
  };
}
