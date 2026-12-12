import { createDecipheriv, createSign, createVerify, randomBytes } from 'node:crypto';
import { toPem } from './alipay';

/**
 * 微信支付 APIv3 · Native 扫码支付。
 * 官方文档：https://pay.weixin.qq.com/docs/merchant/apis/native-payment/direct-jsons/native-prepay.html
 *
 * 必需的商户配置：
 *   WECHAT_MCH_ID           商户号
 *   WECHAT_APP_ID           应用 AppID（与商户号绑定）
 *   WECHAT_MCH_SERIAL_NO    商户 API 证书序列号
 *   WECHAT_MCH_PRIVATE_KEY  商户 API 私钥（apiclient_key.pem）
 *   WECHAT_API_V3_KEY       APIv3 密钥（32 字节，用于回调解密）
 *   WECHAT_PLATFORM_PUBLIC_KEY  微信支付公钥（用于回调验签，强烈建议配置）
 */

export interface WechatCfg {
  mchId: string;
  appId: string;
  serialNo: string;
  privateKey: string;
  apiV3Key: string;
  platformPublicKey?: string;
  base: string;
}

function nonceStr(): string {
  return randomBytes(16).toString('hex');
}

function timestamp(): string {
  return Math.floor(Date.now() / 1000).toString();
}

function signMessage(message: string, privateKey: string): string {
  const signer = createSign('RSA-SHA256');
  signer.update(message, 'utf8');
  return signer.sign(toPem(privateKey, 'PRIVATE KEY'), 'base64');
}

/**
 * 请求签名串：METHOD\nURL_PATH_WITH_QUERY\ntimestamp\nnonce\nbody\n
 * 注意 body 为 GET 时也要带，且为原始字符串。
 */
export function authorizationHeader(
  cfg: Pick<WechatCfg, 'mchId' | 'serialNo' | 'privateKey'>,
  method: string,
  urlPath: string,
  body: string,
): string {
  const ts = timestamp();
  const nonce = nonceStr();
  const message = `${method}\n${urlPath}\n${ts}\n${nonce}\n${body}\n`;
  const signature = signMessage(message, cfg.privateKey);
  return (
    `WECHATPAY2-SHA256-RSA2048 mchid="${cfg.mchId}",` +
    `nonce_str="${nonce}",signature="${signature}",` +
    `timestamp="${ts}",serial_no="${cfg.serialNo}"`
  );
}

async function callWechat(
  cfg: WechatCfg,
  method: 'GET' | 'POST',
  urlPath: string,
  body: Record<string, unknown> | null,
): Promise<{ ok: boolean; status: number; data: Record<string, unknown>; text: string }> {
  const bodyText = body ? JSON.stringify(body) : '';
  const res = await fetch(`${cfg.base}${urlPath}`, {
    method,
    headers: {
      Authorization: authorizationHeader(cfg, method, urlPath, bodyText),
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'User-Agent': 'lamp-and-shelf/1.0',
    },
    body: method === 'POST' ? bodyText : undefined,
    cache: 'no-store',
  });
  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    data = {};
  }
  return { ok: res.ok, status: res.status, data, text };
}

export interface NativeOrderResult {
  codeUrl: string;
  prepayId?: string;
}

/** 下单，拿到 code_url（把它变成二维码，用户微信扫一下就付款） */
export async function createNativeOrder(
  cfg: WechatCfg,
  options: {
    outTradeNo: string;
    description: string;
    totalCents: number;
    notifyUrl: string;
    /** 例：'30m' */
    timeExpire?: string;
  },
): Promise<NativeOrderResult> {
  const payload: Record<string, unknown> = {
    appid: cfg.appId,
    mchid: cfg.mchId,
    description: options.description.slice(0, 127),
    out_trade_no: options.outTradeNo,
    notify_url: options.notifyUrl,
    amount: { total: options.totalCents, currency: 'CNY' },
  };
  if (options.timeExpire) payload.time_expire = options.timeExpire;

  const { ok, status, data, text } = await callWechat(cfg, 'POST', '/v3/pay/transactions/native', payload);
  if (!ok) {
    throw new Error(`微信下单失败（${status}）：${(data.message as string) || text}`);
  }
  const codeUrl = data.code_url as string | undefined;
  if (!codeUrl) throw new Error('微信下单没有返回 code_url');
  return { codeUrl, prepayId: data.prepay_id as string | undefined };
}

export interface WechatQueryResult {
  tradeState?: string;
  transactionId?: string;
  amountTotal?: number;
  payerOpenid?: string;
}

export async function queryOrder(cfg: WechatCfg, outTradeNo: string): Promise<WechatQueryResult> {
  const urlPath = `/v3/pay/transactions/out-trade-no/${encodeURIComponent(outTradeNo)}?mchid=${encodeURIComponent(cfg.mchId)}`;
  const { ok, data, text } = await callWechat(cfg, 'GET', urlPath, null);
  if (!ok) throw new Error(`微信查单失败：${(data.message as string) || text}`);
  const amount = (data.amount || {}) as { total?: number };
  return {
    tradeState: data.trade_state as string | undefined,
    transactionId: data.transaction_id as string | undefined,
    amountTotal: amount.total,
    payerOpenid: (data.payer as { openid?: string } | undefined)?.openid,
  };
}

export interface DecryptedTransaction {
  outTradeNo: string;
  transactionId: string;
  tradeState: string;
  amountTotal: number;
  successTime?: string;
  mchId?: string;
  appId?: string;
}

export interface NotifyVerification {
  ok: boolean;
  reason?: string;
  transaction?: DecryptedTransaction;
}

/** 解析并校验异步通知：先验签（有公钥时），再用 APIv3 密钥解密 resource */
export function verifyAndDecryptNotify(
  cfg: WechatCfg,
  headers: Headers,
  rawBody: string,
): NotifyVerification {
  const signature = headers.get('wechatpay-signature');
  const ts = headers.get('wechatpay-timestamp');
  const nonce = headers.get('wechatpay-nonce');

  if (!signature || !ts || !nonce) return { ok: false, reason: '缺少微信支付签名头' };

  if (cfg.platformPublicKey) {
    const message = `${ts}\n${nonce}\n${rawBody}\n`;
    try {
      const verifier = createVerify('RSA-SHA256');
      verifier.update(message, 'utf8');
      const valid = verifier.verify(toPem(cfg.platformPublicKey, 'PUBLIC KEY'), signature, 'base64');
      if (!valid) return { ok: false, reason: '回调签名校验未通过' };
    } catch (err) {
      return { ok: false, reason: `回调验签异常：${(err as Error).message}` };
    }
  }

  let payload: {
    event_type?: string;
    resource?: { ciphertext?: string; nonce?: string; associated_data?: string; algorithm?: string };
  };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return { ok: false, reason: '回调 body 不是合法 JSON' };
  }

  const resource = payload.resource;
  if (!resource?.ciphertext || !resource.nonce) return { ok: false, reason: '回调缺少 resource' };

  try {
    const key = Buffer.from(cfg.apiV3Key, 'utf8');
    if (key.length !== 32) return { ok: false, reason: 'APIv3 密钥必须是 32 字节' };
    const cipher = Buffer.from(resource.ciphertext, 'base64');
    const authTag = cipher.subarray(cipher.length - 16);
    const data = cipher.subarray(0, cipher.length - 16);
    const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(resource.nonce, 'utf8'));
    decipher.setAuthTag(authTag);
    if (resource.associated_data) {
      decipher.setAAD(Buffer.from(resource.associated_data, 'utf8'));
    }
    const plain = Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
    const tx = JSON.parse(plain) as {
      out_trade_no?: string;
      transaction_id?: string;
      trade_state?: string;
      amount?: { total?: number };
      success_time?: string;
      mchid?: string;
      appid?: string;
    };
    return {
      ok: true,
      transaction: {
        outTradeNo: tx.out_trade_no || '',
        transactionId: tx.transaction_id || '',
        tradeState: tx.trade_state || '',
        amountTotal: tx.amount?.total ?? 0,
        successTime: tx.success_time,
        mchId: tx.mchid,
        appId: tx.appid,
      },
    };
  } catch (err) {
    return { ok: false, reason: `回调解密失败：${(err as Error).message}` };
  }
}
