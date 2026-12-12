import type { OrderStatus, PayProvider } from './types';

/**
 * 状态文案与配色。
 * 单独放一个文件：客户端组件可以直接引用，而不会把服务端的存储层（node:fs 等）
 * 一起打进浏览器包。
 */
export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: '待支付',
  paid: '已支付 · 正在找',
  delivered: '已交付',
  refund_pending: '待处理',
  refunded: '已退款',
  refund_rejected: '退款未通过',
  cancelled: '已取消',
};

export const STATUS_TONE: Record<OrderStatus, string> = {
  pending_payment: 'text-brass-dark bg-brass/10 border-brass/30',
  paid: 'text-olive bg-olive/10 border-olive/30',
  delivered: 'text-olive bg-olive/10 border-olive/30',
  refund_pending: 'text-wine bg-wine/10 border-wine/30',
  refunded: 'text-ink-mute bg-ink-mute/10 border-ink-mute/25',
  refund_rejected: 'text-ink-mute bg-ink-mute/10 border-ink-mute/25',
  cancelled: 'text-ink-mute bg-ink-mute/10 border-ink-mute/25',
};

export const STATUS_FLOW: OrderStatus[] = ['pending_payment', 'paid', 'delivered'];

export function providerLabel(provider: PayProvider): string {
  switch (provider) {
    case 'alipay':
      return '支付宝';
    case 'wechat':
      return '微信支付';
    case 'demo':
      return '演示沙箱';
    case 'manual':
      return '人工确认';
    default:
      return provider;
  }
}
