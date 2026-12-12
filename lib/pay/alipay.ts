import { createSign, createVerify } from 'node:crypto';

/**
 * 支付宝电脑网站支付（alipay.trade.page.pay）+ RSA2(SHA256WithRSA) 签名。
 * 官方文档：https://opendocs.alipay.com/open/270/105899
 *
 * 只需要三样东西：应用私钥、支付宝公钥、APPID。
 * 私钥支持「PEM」或「一行 base64」两种写法，都能吃。
 */

export function toPem(raw: string, kind: 'PRIVATE KEY' | 'PUBLIC KEY'): string {
  const value = raw.trim().replace(/\\n/g, '\n');
  if (value.includes('-----BEGIN')) return value;
  const body = value.replace(/\s+/g, '');
  const wrapped = body.match(/.{1,64}/g)?.join('\n') ?? body;
  return `-----BEGIN ${kind}-----\n${wrapped}\n-----END ${kind}-----\n`;
}

/** 支付宝要求的时间戳：yyyy-MM-dd HH:mm:ss（中国时区） */
export function alipayTimestamp(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
  // sv-SE 输出形如 2026-12-12 18:37:29
  return parts.replace('T', ' ');
}

/**
 * 待签名串：去掉 sign 与空值，按 key 升序，k=v 用 & 连接，值不做 URL 编码。
 * 注意 sign_type 要参与签名。
 */
export function signContent(params: Record<string, string>): string {
  return Object.keys(params)
    .filter((key) => key !== 'sign' && params[key] !== undefined && params[key] !== '')
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
}

export function rsa2Sign(content: string, privateKeyPem: string): string {
  const signer = createSign('RSA-SHA256');
  signer.update(content, 'utf8');
  return signer.sign(toPem(privateKeyPem, 'PRIVATE KEY'), 'base64');
}

export function rsa2Verify(content: string, sign: string, publicKeyPem: string): boolean {
  try {
    const verifier = createVerify('RSA-SHA256');
    verifier.update(content, 'utf8');
    return verifier.verify(toPem(publicKeyPem, 'PUBLIC KEY'), sign, 'base64');
  } catch {
    return false;
  }
}

export interface AlipayPagePayOptions {
  appId: string;
  privateKey: string;
  gateway: string;
  outTradeNo: string;
  /** 单位：分 */
  amountCents: number;
  subject: string;
  notifyUrl: string;
  returnUrl: string;
}

/** 生成可直接 302 跳转的电脑网站支付地址 */
export function buildPagePayUrl(options: AlipayPagePayOptions): string {
  const bizContent = JSON.stringify({
    out_trade_no: options.outTradeNo,
    total_amount: (options.amountCents / 100).toFixed(2),
    subject: options.subject.slice(0, 200),
    product_code: 'FAST_INSTANT_TRADE_PAY',
  });

  const params: Record<string, string> = {
    app_id: options.appId,
    method: 'alipay.trade.page.pay',
    format: 'JSON',
    charset: 'utf-8',
    sign_type: 'RSA2',
    timestamp: alipayTimestamp(),
    version: '1.0',
    notify_url: options.notifyUrl,
    return_url: options.returnUrl,
    biz_content: bizContent,
  };

  const sign = rsa2Sign(signContent(params), options.privateKey);
  const query = Object.entries({ ...params, sign })
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');

  return `${options.gateway}?${query}`;
}

/** 校验异步通知（notify_url）的签名 */
export function verifyNotify(
  params: Record<string, string>,
  alipayPublicKey: string,
): boolean {
  const sign = params.sign;
  if (!sign) return false;
  const content = signContent(params);
  return rsa2Verify(content, sign, alipayPublicKey);
}

export interface AlipayQueryResult {
  tradeStatus?: string;
  totalAmount?: string;
  tradeNo?: string;
  verified: boolean;
  code?: string;
  message?: string;
}

/** 主动查询一笔交易（用于 return_url 回来时确认，不信前端） */
export async function queryTrade(
  outTradeNo: string,
  cfg: { appId: string; privateKey: string; publicKey: string; gateway: string },
): Promise<AlipayQueryResult> {
  const params: Record<string, string> = {
    app_id: cfg.appId,
    method: 'alipay.trade.query',
    format: 'JSON',
    charset: 'utf-8',
    sign_type: 'RSA2',
    timestamp: alipayTimestamp(),
    version: '1.0',
    biz_content: JSON.stringify({ out_trade_no: outTradeNo }),
  };
  const sign = rsa2Sign(signContent(params), cfg.privateKey);
  const query = Object.entries({ ...params, sign })
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');

  const res = await fetch(`${cfg.gateway}?${query}`, { method: 'GET', cache: 'no-store' });
  const raw = await res.text();

  let verified = false;
  try {
    const node = extractNode(raw, 'alipay_trade_query_response');
    if (node) verified = rsa2Verify(node.raw, extractSign(raw), cfg.publicKey);
  } catch {
    verified = false;
  }

  try {
    const json = JSON.parse(raw) as {
      alipay_trade_query_response?: {
        code?: string;
        msg?: string;
        sub_msg?: string;
        trade_status?: string;
        total_amount?: string;
        trade_no?: string;
      };
    };
    const node = json.alipay_trade_query_response;
    return {
      code: node?.code,
      message: node?.sub_msg || node?.msg,
      tradeStatus: node?.trade_status,
      totalAmount: node?.total_amount,
      tradeNo: node?.trade_no,
      verified,
    };
  } catch {
    return { verified, message: '支付宝返回内容无法解析' };
  }
}

/** 从响应原文里抠出某个节点的原始 JSON 字符串（支付宝验签要求原文一致性） */
function extractNode(raw: string, name: string): { raw: string } | null {
  const marker = `"${name}"`;
  const at = raw.indexOf(marker);
  if (at < 0) return null;
  const start = raw.indexOf('{', at);
  if (start < 0) return null;
  let depth = 0;
  let inString = false;
  for (let i = start; i < raw.length; i += 1) {
    const ch = raw[i];
    if (inString) {
      if (ch === '\\') i += 1;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return { raw: raw.slice(start, i + 1) };
    }
  }
  return null;
}

function extractSign(raw: string): string {
  const match = raw.match(/"sign"\s*:\s*"([^"]+)"/);
  return match ? match[1] : '';
}
