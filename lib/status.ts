import type { OrderStatus, PayProvider } from './types';

export const STATUS_LABEL: Record<OrderStatus, string> = {
  awaiting_tip: '待打赏',
  searching: '搜索中',
  delivered: '已叼着猎物回归',
  gave_up: '放弃搜索',
  after_sales: '猎户审核中',
  refunded: '猎户已经斥责动物，并归还用户打赏金',
  failed: '搜索失败 · 赏金已退还',
  after_sales_rejected: '猎户驳回售后 · 交易完成',
};

/** 简短版，用于标签/表格 */
export const STATUS_SHORT: Record<OrderStatus, string> = {
  awaiting_tip: '待打赏',
  searching: '搜索中',
  delivered: '已叼回猎物',
  gave_up: '放弃搜索',
  after_sales: '猎户审核中',
  refunded: '已退赏金',
  failed: '搜索失败已退',
  after_sales_rejected: '售后驳回',
};

export const STATUS_TONE: Record<OrderStatus, string> = {
  awaiting_tip: 'text-brass-dark bg-brass/10 border-brass/30',
  searching: 'text-brass-dark bg-brass/10 border-brass/35',
  delivered: 'text-olive bg-olive/10 border-olive/30',
  gave_up: 'text-ink-mute bg-ink-mute/10 border-ink-mute/25',
  after_sales: 'text-wine bg-wine/10 border-wine/30',
  refunded: 'text-wine bg-wine/[0.07] border-wine/25',
  failed: 'text-ink-mute bg-ink-mute/10 border-ink-mute/25',
  after_sales_rejected: 'text-ink-mute bg-ink-mute/10 border-ink-mute/25',
};

export const TIMELINE_LABEL: Record<string, string> = {
  created: '提交委托并锁定书目',
  paid: '打赏到账，猎户放狗出门',
  refunded_before: '放弃搜索，赏金退回',
  found: '猎物叼回来了',
  failed: '空手而归，赏金原路退回',
  after_sales_opened: '买家申请售后，猎户审核中',
  after_sales_reply: '猎户回复了售后',
  after_sales_refunded: '猎户斥责了动物，并归还打赏金',
  after_sales_rejected: '猎户驳回售后',
  download_issued: '下载链接已签发',
};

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
