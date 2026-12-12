/**
 * 订单与支付的领域类型。
 * 金额一律以「分」为整数存储，避免浮点误差（499 = ¥4.99）。
 */

export type OrderStatus =
  | 'pending_payment' // 待支付
  | 'paid' // 已支付 · 正在找
  | 'delivered' // 已交付
  | 'refund_pending' // 待处理（用户已申请退款）
  | 'refunded' // 已退款
  | 'refund_rejected' // 退款未通过
  | 'cancelled'; // 已取消

export type PayProvider = 'alipay' | 'wechat' | 'demo' | 'manual';

export interface BookRequestItem {
  /** 书名（可含副标题） */
  title?: string;
  /** ISBN / 统一书号 / 豆瓣编号等 */
  isbn?: string;
  /** 作者 · 译者 */
  author?: string;
  /** 任何有助于定位的线索：封面描述、目录截图、出版年份、模糊记忆…… */
  hint?: string;
}

export interface ContactInfo {
  email?: string;
  wechat?: string;
  phone?: string;
}

export interface QuoteGroup {
  /** 例如「第 1 本」「第 2–5 本」「第 6 本起」 */
  label: string;
  unitPrice: number;
  qty: number;
  subtotal: number;
}

export interface Quote {
  count: number;
  unitPrices: number[];
  total: number;
  currency: 'CNY';
  groups: QuoteGroup[];
}

export interface TimelineEntry {
  at: string;
  type: string;
  note?: string;
}

export interface RefundInfo {
  requestedAt: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  handledAt?: string;
  note?: string;
}

export interface PaymentInfo {
  provider: PayProvider;
  outTradeNo: string;
  tradeNo?: string;
  paidAt?: string;
  amount: number;
}

export interface Order {
  orderNo: string;
  createdAt: string;
  updatedAt: string;
  items: BookRequestItem[];
  contact: ContactInfo;
  /** 支付前的留言 */
  message?: string;
  quote: Quote;
  amount: number;
  status: OrderStatus;
  payment?: PaymentInfo;
  refund?: RefundInfo;
  timeline: TimelineEntry[];
  /** 交付说明（站长填写） */
  deliveryNote?: string;
}
