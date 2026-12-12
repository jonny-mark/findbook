import type { Quote, QuoteGroup } from './types';

/**
 * 阶梯计价：第 1 本 ¥4.99；第 2–5 本 ¥3.99/本；第 6 本起 ¥2.99/本。
 * 同一个订单内合并计算（一本一单时永远是 ¥4.99，多本一起委托更划算）。
 */
export const PRICING = {
  currency: 'CNY' as const,
  tiers: [
    { from: 1, to: 1, unit: 499 },
    { from: 2, to: 5, unit: 399 },
    { from: 6, to: Number.POSITIVE_INFINITY, unit: 299 },
  ],
  maxBooks: 20,
  /** 参考：经典中文排版 */
  note: '同一订单内阶梯计价，可一次委托多本',
};

export function unitPriceFor(index: number): number {
  const nth = index + 1; // 第几本
  for (const tier of PRICING.tiers) {
    if (nth >= tier.from && nth <= tier.to) return tier.unit;
  }
  return PRICING.tiers[PRICING.tiers.length - 1].unit;
}

export function quoteFor(count: number): Quote {
  const n = Math.max(1, Math.min(PRICING.maxBooks, Math.floor(count) || 1));
  const unitPrices = Array.from({ length: n }, (_, i) => unitPriceFor(i));
  const total = unitPrices.reduce((sum, v) => sum + v, 0);

  const groups: QuoteGroup[] = [];
  if (n >= 1) groups.push({ label: '第 1 本', unitPrice: 499, qty: 1, subtotal: 499 });
  const mid = Math.min(n, 5) - 1;
  if (mid > 0) {
    groups.push({
      label: mid === 1 ? '第 2 本' : `第 2–${Math.min(n, 5)} 本`,
      unitPrice: 399,
      qty: mid,
      subtotal: mid * 399,
    });
  }
  if (n > 5) {
    groups.push({ label: '第 6 本起', unitPrice: 299, qty: n - 5, subtotal: (n - 5) * 299 });
  }

  return { count: n, unitPrices, total, currency: 'CNY', groups };
}

/** 499 → "4.99" */
export function yuan(cents: number): string {
  return (cents / 100).toFixed(2);
}

/** 499 → "¥4.99" */
export function yuanLabel(cents: number): string {
  return `¥${yuan(cents)}`;
}
