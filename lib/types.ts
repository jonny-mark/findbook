/**
 * 打赏寻书 · 领域类型
 * 金额一律以「分」为整数（299 = ¥2.99）。
 */

export type AnimalId = 'spaniel' | 'rattlesnake' | 'cheetah';

export type PayProvider = 'alipay' | 'wechat' | 'demo' | 'manual';

/**
 * 搜索状态。文案完全按业务方要求：
 *  searching  → 搜索中
 *  delivered  → 已叼着猎物回归
 *  gave_up    → 放弃搜索
 *  after_sales→ 猎户审核中
 *  refunded   → 猎户已经斥责动物，并归还用户打赏金
 */
export type OrderStatus =
  | 'awaiting_tip'
  | 'searching'
  | 'delivered'
  | 'gave_up'
  | 'after_sales'
  | 'refunded'
  | 'failed'
  | 'after_sales_rejected';

export type LegalChannelKind = 'public-domain' | 'borrow' | 'library' | 'buy';

export interface LegalChannel {
  kind: LegalChannelKind;
  label: string;
  url: string;
  note?: string;
}

/** 初步搜索确认下来的那本书 */
export interface BookMeta {
  /** 源内唯一键，例如 catalog:pedro-paramo / google:abc123 */
  key: string;
  title: string;
  subtitle?: string;
  authors: string[];
  publisher?: string;
  year?: string;
  isbn?: string;
  pages?: number;
  language?: string;
  categories: string[];
  coverUrl?: string;
  toc?: string[];
  /** 目录从哪儿来的，界面上要如实标注 */
  tocFrom?: 'catalog' | 'openlibrary' | 'description';
  /** 开头一句／第一句原文，用来核对是不是同一本 */
  firstLine?: string;
  /** 公开记录里一共收录了多少个版本（版本越多，越要注意选对版本） */
  editionCount?: number;
  /** 出版年份跨度（去重、升序，最多 8 个） */
  publishYears?: string[];
  /** 其他出版社署名 */
  publishers?: string[];
  /** 装帧／开本等 */
  physicalFormat?: string;
  /** Open Library 的电子可读状态 */
  ebookAccess?: 'public' | 'borrowable' | 'printdisabled' | 'no_ebook';
  /** Internet Archive 的扫描件标识，可链过去翻内页 */
  iaIds?: string[];
  /** 真·原书目录页（Internet Archive 扫描件）；拿得到就优先展示它 */
  tocScan?: { id: string; page: number; imageUrl: string; readerUrl: string };
  summary?: string;
  source: 'catalog' | 'google' | 'openlibrary';
  sourceUrl?: string;
  channels?: LegalChannel[];
  /** 铅字封面的配色（没有 coverUrl 时使用） */
  palette?: { bg: string; bg2: string; ink: string; foil: string };
  design?: 'classic' | 'band' | 'grid' | 'type';
}

export interface ContactInfo {
  email?: string;
  wechat?: string;
  phone?: string;
}

export interface HuntRecord {
  animal: AnimalId;
  startedAt: string;
  /** 预计归来时间 */
  endsAt: string;
  resolvedAt?: string;
  outcome?: 'found' | 'failed';
  /** 猎物文件名，落在数据目录 files/ 下 */
  fileName?: string;
  fileBytes?: number;
  /** 猎物是什么：公版全本／寻书档案／运营方自有文件 */
  fileKind?: 'public-domain' | 'dossier' | 'own-file';
  /** 交付时的 MIME，下载时原样回给浏览器 */
  fileMime?: string;
  /** 给用户看的交付物名称 */
  fileLabel?: string;
  /** 公版全本的来源（Vercel 这类无盘环境下载时按它重新取） */
  source?: { iaId: string; name: string };
  download?: {
    token: string;
    issuedAt: string;
    expiresAt: string;
  };
}

export interface AfterSalesMessage {
  at: string;
  role: 'user' | 'hunter';
  text: string;
  wechat?: string;
}

export interface AfterSales {
  status: 'pending' | 'refunded' | 'rejected';
  openedAt: string;
  reason: string;
  wechat?: string;
  messages: AfterSalesMessage[];
  handledAt?: string;
  hunterNote?: string;
}

export interface PaymentInfo {
  provider: 'alipay' | 'wechat' | 'demo' | 'manual';
  outTradeNo: string;
  tradeNo?: string;
  paidAt?: string;
  amount: number;
}

export interface TimelineEntry {
  at: string;
  type: string;
  note?: string;
}

export interface RefundRecord {
  at: string;
  amount: number;
  kind: 'failed' | 'gave-up' | 'after-sales';
  reason: string;
}

export interface Order {
  orderNo: string;
  /** 浏览器匿名身份（cookie），用于「我的搜索记录」与历史记录 */
  userId: string;
  createdAt: string;
  updatedAt: string;
  book: BookMeta;
  animal: AnimalId;
  amount: number;
  status: OrderStatus;
  /** 支付前留言 */
  message?: string;
  contact: ContactInfo;
  agreement: { disclaimer: true; terms: true; at: string };
  hunt?: HuntRecord;
  payment?: PaymentInfo;
  afterSales?: AfterSales;
  refund?: RefundRecord;
  timeline: TimelineEntry[];
  /** 记录访问端信息（后台打赏页展示用） */
  meta?: { userAgent?: string; ip?: string };
}
