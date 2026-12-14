'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { STATUS_LABEL, STATUS_SHORT } from '@/lib/status';
import { animalById } from '@/lib/animals';
import { formatDateTime } from '@/lib/format';
import { yuanLabel } from '@/lib/money';
import type { AfterSalesMessage, BookMeta, OrderStatus } from '@/lib/types';
import { ArrowRight, Check, Info, Loupe } from './Icons';

interface AdminOrder {
  orderNo: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  animal: string;
  animalName: string;
  amount: number;
  book: BookMeta;
  message?: string;
  contact: { email?: string; wechat?: string; phone?: string };
  agreementAt?: string;
  payment?: { provider: string; paidAt?: string; tradeNo?: string };
  hunt?: { startedAt: string; endsAt: string; resolvedAt?: string; outcome?: string; fileBytes?: number };
  afterSales?: {
    status: 'pending' | 'refunded' | 'rejected';
    openedAt: string;
    reason: string;
    wechat?: string;
    messages: AfterSalesMessage[];
    hunterNote?: string;
  };
  refund?: { at: string; amount: number; reason: string };
  timeline: { at: string; type: string; note?: string }[];
  userId: string;
  meta?: { userAgent?: string; ip?: string };
}

interface Counts {
  total: number;
  awaiting: number;
  searching: number;
  delivered: number;
  afterSales: number;
  refunded: number;
  failed: number;
  gaveUp: number;
  revenue: number;
  refundedAmount: number;
}

interface SafeSettings {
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
  source: string;
}

const STATUS_FILTERS: { key: string; label: string }[] = [
  { key: '', label: '全部' },
  { key: 'searching', label: '搜索中' },
  { key: 'delivered', label: '已叼回' },
  { key: 'after_sales', label: '猎户审核中' },
  { key: 'failed', label: '搜索失败' },
  { key: 'gave_up', label: '放弃搜索' },
  { key: 'awaiting_tip', label: '待打赏' },
];

export function AdminConsole() {
  const router = useRouter();
  const [tab, setTab] = useState<'tips' | 'after-sales' | 'payment'>('tips');
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [status, setStatus] = useState('');
  const [keyword, setKeyword] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<Record<string, string>>({});
  const [openPanel, setOpenPanel] = useState<string | null>(null);
  const [settings, setSettings] = useState<SafeSettings | null>(null);
  const [availability, setAvailability] = useState<{ alipay: boolean; wechat: boolean; demo: boolean; mode: string } | null>(null);
  const [payForm, setPayForm] = useState({
    appId: '',
    privateKey: '',
    publicKey: '',
    gateway: '',
    mchId: '',
    wxAppId: '',
    serialNo: '',
    wxPrivateKey: '',
    apiV3Key: '',
    platformPublicKey: '',
  });
  const [savingPay, setSavingPay] = useState(false);

  const load = useCallback(
    async (scope?: string) => {
      setLoading(true);
      setError(null);
      try {
        const query = new URLSearchParams();
        if (status) query.set('status', status);
        if (keyword) query.set('q', keyword);
        if (from) query.set('from', from);
        if (to) query.set('to', `${to}T23:59:59`);
        if (scope) query.set('scope', scope);
        const res = await fetch(`/api/admin/orders?${query.toString()}`, { cache: 'no-store' });
        const data = (await res.json()) as { orders?: AdminOrder[]; counts?: Counts; error?: string };
        if (!res.ok) throw new Error(data.error || '读取失败');
        setOrders(data.orders || []);
        setCounts(data.counts || null);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [status, keyword, from, to],
  );

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/settings/payment', { cache: 'no-store' });
      const data = (await res.json()) as {
        settings?: SafeSettings;
        availability?: typeof availability;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || '读取支付配置失败');
      setSettings(data.settings || null);
      setAvailability(data.availability || null);
    } catch (err) {
      setError((err as Error).message);
    }
  }, []);

  useEffect(() => {
    void load(tab === 'after-sales' ? 'after-sales' : undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  useEffect(() => {
    if (tab === 'payment' && !settings) void loadSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, settings]);

  const act = async (orderNo: string, action: string, text?: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderNo}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action, note: text, text }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || '操作失败');
      setOpenPanel(null);
      setNote({});
      await load(tab === 'after-sales' ? 'after-sales' : undefined);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const savePayment = async () => {
    setSavingPay(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/settings/payment', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          alipay: {
            appId: payForm.appId,
            privateKey: payForm.privateKey,
            publicKey: payForm.publicKey,
            gateway: payForm.gateway,
          },
          wechat: {
            mchId: payForm.mchId,
            appId: payForm.wxAppId,
            serialNo: payForm.serialNo,
            privateKey: payForm.wxPrivateKey,
            apiV3Key: payForm.apiV3Key,
            platformPublicKey: payForm.platformPublicKey,
          },
        }),
      });
      const data = (await res.json()) as { settings?: SafeSettings; availability?: typeof availability; error?: string };
      if (!res.ok) throw new Error(data.error || '保存失败');
      setSettings(data.settings || null);
      setAvailability(data.availability || null);
      setPayForm({
        appId: '',
        privateKey: '',
        publicKey: '',
        gateway: '',
        mchId: '',
        wxAppId: '',
        serialNo: '',
        wxPrivateKey: '',
        apiV3Key: '',
        platformPublicKey: '',
      });
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSavingPay(false);
    }
  };

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.refresh();
  };

  return (
    <div>
      {/* 顶部：三个模块 */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: 'tips', label: '打赏页' },
            { key: 'after-sales', label: '售后页' },
            { key: 'payment', label: '支付模块配置' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key as typeof tab)}
              className={`rounded-full border px-4 py-[7px] text-[12.5px] tracking-[0.06em] transition-colors ${
                tab === item.key
                  ? 'border-brass/60 bg-brass/10 text-brass-dark'
                  : 'border-line bg-paper-soft/40 text-ink-mute hover:border-line-strong'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button type="button" onClick={logout} className="btn-quiet">
          退出登录
        </button>
      </div>

      {error ? (
        <div className="mt-4 rounded-sm border border-wine/30 bg-wine/[0.06] px-4 py-3 text-[12.5px] text-wine">
          {error}
        </div>
      ) : null}

      {/* ── 打赏页 ── */}
      {tab === 'tips' ? (
        <div className="mt-6">
          {counts ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
              {[
                { label: '全部搜索记录', value: String(counts.total) },
                { label: '待打赏', value: String(counts.awaiting) },
                { label: '搜索中', value: String(counts.searching) },
                { label: '已叼回', value: String(counts.delivered) },
                { label: '猎户审核中', value: String(counts.afterSales) },
                { label: '已收打赏', value: yuanLabel(counts.revenue) },
                { label: '已退金额', value: yuanLabel(counts.refundedAmount) },
              ].map((card) => (
                <div key={card.label} className="rounded-sm border border-line bg-paper-soft/50 px-4 py-3.5">
                  <div className="field-key">{card.label}</div>
                  <div className="mt-1.5 font-serif-cn text-[17px] font-semibold text-ink">
                    {card.value}
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter.key}
                type="button"
                onClick={() => setStatus(filter.key)}
                className={`rounded-full border px-3.5 py-1.5 text-[11.5px] transition-colors ${
                  status === filter.key
                    ? 'border-brass/60 bg-brass/10 text-brass-dark'
                    : 'border-line bg-paper-soft/40 text-ink-mute hover:border-line-strong'
                }`}
              >
                {filter.label}
              </button>
            ))}
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <div className="relative">
                <Loupe className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
                <input
                  className="field !py-2 !pl-9 !text-[12px]"
                  placeholder="搜索编号 / 书名 / 联系方式"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void load();
                  }}
                />
              </div>
              <input
                type="date"
                className="field !w-auto !py-2 !text-[12px]"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
              <input
                type="date"
                className="field !w-auto !py-2 !text-[12px]"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
              <button type="button" onClick={() => load()} disabled={loading} className="btn btn-ghost !px-4 !py-2 !text-[12px]">
                {loading ? '读取中…' : '筛选'}
              </button>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {orders.length === 0 && !loading ? (
              <div className="rounded-sm border border-dashed border-line-strong/70 px-6 py-12 text-center">
                <p className="font-serif-cn text-[14px] text-ink-mute">这个条件下没有搜索。</p>
              </div>
            ) : null}

            {orders.map((order) => (
              <article key={order.orderNo} className="catalog rounded-sm px-5 pb-5 pt-6 md:px-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="pill border-line bg-paper-deep/40 text-[11px] text-ink-soft">
                      {STATUS_SHORT[order.status]}
                    </span>
                    <span className="font-mono text-[12px] tracking-[0.08em] text-ink">{order.orderNo}</span>
                    <span className="font-mono text-[10px] tracking-[0.08em] text-ink-faint">
                      {order.animalName} · {yuanLabel(order.amount)}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-ink-faint">
                    {formatDateTime(order.createdAt)}
                  </span>
                </div>

                <div className="mt-3.5 grid gap-4 md:grid-cols-[1.35fr_1fr]">
                  <div>
                    <div className="font-serif-cn text-[14px] font-semibold text-ink">
                      {order.book?.title || '（旧数据）'}
                      <span className="ml-2 font-mono text-[10px] font-normal text-ink-faint">
                        {order.book?.isbn || '无 ISBN'}
                      </span>
                    </div>
                    <div className="mt-1 text-[11.5px] text-ink-mute">
                      {(order.book?.authors || []).join(' · ')} · {order.book?.publisher || '—'}
                    </div>
                    {order.message ? (
                      <p className="mt-2 border-l border-line pl-3 text-[11.5px] leading-[1.8] text-ink-mute">
                        留言：{order.message}
                      </p>
                    ) : null}
                    {order.afterSales ? (
                      <p className="mt-2 rounded-sm border border-wine/20 bg-wine/[0.04] px-3 py-2 text-[11.5px] leading-[1.8] text-ink-soft">
                        售后：{order.afterSales.reason}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-1 text-[11.5px]">
                    {[
                      ['邮箱', order.contact.email],
                      ['微信', order.contact.wechat],
                      ['手机', order.contact.phone],
                      ['浏览器 ID', order.userId?.slice(0, 14)],
                      ['支付方式', order.payment?.provider],
                      ['归返', order.hunt?.resolvedAt ? formatDateTime(order.hunt.resolvedAt) : '—'],
                    ]
                      .filter(([, value]) => Boolean(value))
                      .map(([label, value]) => (
                        <div key={label as string} className="flex justify-between gap-3">
                          <span className="text-ink-faint">{label}</span>
                          <span className="select-all truncate text-ink-soft">{value}</span>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3.5">
                  {order.status === 'awaiting_tip' ? (
                    <button
                      type="button"
                      onClick={() => act(order.orderNo, 'mark-paid')}
                      className="btn btn-primary !px-3.5 !py-2 !text-[11.5px]"
                    >
                      人工确认收款
                    </button>
                  ) : null}
                  {order.status === 'searching' ? (
                    <button
                      type="button"
                      onClick={() => act(order.orderNo, 'resolve')}
                      className="btn btn-ghost !px-3.5 !py-2 !text-[11.5px]"
                    >
                      立刻结算（调试用）
                    </button>
                  ) : null}
                  {order.status === 'after_sales' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => act(order.orderNo, 'refund', note[order.orderNo])}
                        className="btn btn-primary !px-3.5 !py-2 !text-[11.5px]"
                      >
                        斥责动物并退款
                      </button>
                      <button
                        type="button"
                        onClick={() => act(order.orderNo, 'reject', note[order.orderNo])}
                        className="btn btn-danger !px-3.5 !py-2 !text-[11.5px]"
                      >
                        驳回售后
                      </button>
                    </>
                  ) : null}
                  {order.afterSales?.status === 'pending' ? (
                    <button
                      type="button"
                      onClick={() =>
                        setOpenPanel(openPanel === order.orderNo ? null : order.orderNo)
                      }
                      className="btn-quiet"
                    >
                      {openPanel === order.orderNo ? '收起回复' : '回复买家'}
                    </button>
                  ) : null}
                  {order.status === 'delivered' ? (
                    <span className="flex items-center gap-1.5 text-[11px] text-olive">
                      <Check className="h-3 w-3" />
                      已交付 · 下载链接 24 小时
                    </span>
                  ) : null}
                </div>

                {openPanel === order.orderNo ? (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      className="field !py-2 !text-[12px]"
                      placeholder="以猎户身份回复（会出现在售后沟通页）"
                      value={note[order.orderNo] || ''}
                      onChange={(e) => setNote({ ...note, [order.orderNo]: e.target.value })}
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => act(order.orderNo, 'reply', note[order.orderNo])}
                      className="btn btn-primary !px-4 !py-2 !text-[12px]"
                    >
                      发送回复
                    </button>
                  </div>
                ) : null}

                {order.afterSales?.messages?.length ? (
                  <details className="mt-3 rounded-sm border border-line/70 bg-paper-soft/40 px-3.5 py-2.5">
                    <summary className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.16em] text-ink-mute">
                      售后对话（{order.afterSales.messages.length}）
                    </summary>
                    <div className="mt-2.5 space-y-2">
                      {order.afterSales.messages.map((message, index) => (
                        <div key={index} className="text-[11.5px] leading-[1.8]">
                          <span className="mr-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-brass">
                            {message.role === 'user' ? '买家' : '猎户'}
                          </span>
                          <span className="text-ink-soft">{message.text}</span>
                          {message.wechat ? (
                            <span className="ml-2 font-mono text-[10px] text-ink-faint">
                              wx:{message.wechat}
                            </span>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </details>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {/* ── 售后页 ── */}
      {tab === 'after-sales' ? (
        <div className="mt-6">
          <div className="flex items-start gap-2.5 rounded-sm border border-dashed border-line-strong/70 px-4 py-3.5">
            <Info className="mt-[2px] h-3.5 w-3.5 shrink-0 text-ink-faint" />
            <p className="text-[11.5px] leading-[1.85] text-ink-faint">
              这里只列走过售后的搜索。回复会立刻出现在买家的售后沟通页；退款只改状态与账目，
              真金白银请在支付宝/微信商户后台手动退回。
            </p>
          </div>

          <div className="mt-5 space-y-4">
            {orders.length === 0 && !loading ? (
              <div className="rounded-sm border border-dashed border-line-strong/70 px-6 py-12 text-center">
                <p className="font-serif-cn text-[14px] text-ink-mute">还没有售后。</p>
              </div>
            ) : null}

            {orders.map((order) => (
              <article key={order.orderNo} className="catalog rounded-sm px-5 pb-5 pt-6 md:px-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="pill border-wine/30 bg-wine/10 text-[11px] text-wine">
                      {order.afterSales?.status === 'pending'
                        ? '猎户审核中'
                        : order.afterSales?.status === 'refunded'
                          ? '已退款'
                          : '已驳回'}
                    </span>
                    <span className="font-mono text-[12px] text-ink">{order.orderNo}</span>
                  </div>
                  <span className="font-mono text-[10px] text-ink-faint">
                    {order.afterSales?.openedAt ? formatDateTime(order.afterSales.openedAt) : ''}
                  </span>
                </div>

                <div className="mt-3 text-[12.5px] leading-[1.85] text-ink-soft">
                  <span className="font-serif-cn font-semibold">{order.book?.title || '（旧数据）'}</span>
                  <span className="mx-2 text-ink-faint">·</span>
                  买家 {order.contact.email || order.contact.wechat || order.contact.phone || '—'}
                </div>

                <div className="mt-3 space-y-2 rounded-sm border border-line/70 bg-paper-soft/40 px-4 py-3">
                  {order.afterSales?.messages.map((message, index) => (
                    <div key={index} className="text-[12px] leading-[1.85]">
                      <span
                        className={`mr-2 font-mono text-[9.5px] uppercase tracking-[0.14em] ${
                          message.role === 'user' ? 'text-ink-faint' : 'text-brass'
                        }`}
                      >
                        {message.role === 'user' ? '买家' : '猎户'}
                      </span>
                      <span className="text-ink-soft">{message.text}</span>
                      {message.wechat ? (
                        <span className="ml-2 font-mono text-[10px] text-ink-faint">
                          微信 · {message.wechat}
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>

                {order.afterSales?.status === 'pending' ? (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      className="field flex-1 !py-2 !text-[12px]"
                      placeholder="给买家的回复（也可作为退款说明）"
                      value={note[order.orderNo] || ''}
                      onChange={(e) => setNote({ ...note, [order.orderNo]: e.target.value })}
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => act(order.orderNo, 'reply', note[order.orderNo])}
                        className="btn btn-ghost !px-4 !py-2 !text-[12px]"
                      >
                        只回复
                      </button>
                      <button
                        type="button"
                        onClick={() => act(order.orderNo, 'refund', note[order.orderNo])}
                        className="btn btn-primary !px-4 !py-2 !text-[12px]"
                      >
                        斥责并退款
                      </button>
                      <button
                        type="button"
                        onClick={() => act(order.orderNo, 'reject', note[order.orderNo])}
                        className="btn btn-danger !px-4 !py-2 !text-[12px]"
                      >
                        驳回
                      </button>
                    </div>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {/* ── 支付配置 ── */}
      {tab === 'payment' ? (
        <div className="mt-6 space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: '支付宝', ready: settings?.alipay.ready, mode: availability?.alipay },
              { label: '微信支付', ready: settings?.wechat.ready, mode: availability?.wechat },
              { label: '演示沙箱', ready: availability?.demo, mode: availability?.demo },
            ].map((item) => (
              <div key={item.label} className="rounded-sm border border-line bg-paper-soft/50 px-4 py-3.5">
                <div className="field-key">{item.label}</div>
                <div
                  className={`mt-1.5 font-serif-cn text-[15px] font-semibold ${
                    item.ready ? 'text-olive' : 'text-ink-mute'
                  }`}
                >
                  {item.ready ? '已就绪' : '未配置'}
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* 支付宝 */}
            <div className="catalog rounded-sm px-6 pb-7 pt-7">
              <div className="field-key">支付宝 · 电脑网站支付</div>
              <p className="mt-2 text-[11.5px] leading-[1.85] text-ink-mute">
                保存后立即生效。密钥只在服务端使用，页面上只会显示尾号。
              </p>
              <div className="mt-4 space-y-3">
                <label className="block">
                  <span className="field-key">APPID</span>
                  <input
                    className="field mt-1.5 font-mono !text-[12.5px]"
                    placeholder={settings?.alipay.appId || '2021xxxxxxxxxxxx'}
                    value={payForm.appId}
                    onChange={(e) => setPayForm({ ...payForm, appId: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="field-key">
                    应用私钥 {settings?.alipay.hasPrivateKey ? `（已配置 ${settings.alipay.privateKeyTail}）` : ''}
                  </span>
                  <textarea
                    className="field mt-1.5 font-mono !text-[11.5px]"
                    rows={3}
                    placeholder={settings?.alipay.hasPrivateKey ? '留空表示不修改；填 __CLEAR__ 清空' : 'MIIEvQIBADANBg...'}
                    value={payForm.privateKey}
                    onChange={(e) => setPayForm({ ...payForm, privateKey: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="field-key">
                    支付宝公钥 {settings?.alipay.hasPublicKey ? `（已配置 ${settings.alipay.publicKeyTail}）` : ''}
                  </span>
                  <textarea
                    className="field mt-1.5 font-mono !text-[11.5px]"
                    rows={3}
                    placeholder={settings?.alipay.hasPublicKey ? '留空表示不修改' : 'MIIBIjANBgkq...'}
                    value={payForm.publicKey}
                    onChange={(e) => setPayForm({ ...payForm, publicKey: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="field-key">网关</span>
                  <input
                    className="field mt-1.5 font-mono !text-[12px]"
                    placeholder={settings?.alipay.gateway || 'https://openapi.alipay.com/gateway.do'}
                    value={payForm.gateway}
                    onChange={(e) => setPayForm({ ...payForm, gateway: e.target.value })}
                  />
                </label>
              </div>
            </div>

            {/* 微信 */}
            <div className="catalog rounded-sm px-6 pb-7 pt-7">
              <div className="field-key">微信支付 · APIv3 Native</div>
              <p className="mt-2 text-[11.5px] leading-[1.85] text-ink-mute">
                需要商户号、绑定 AppID、APIv3 密钥与商户证书。回调地址：/api/pay/wechat/notify
              </p>
              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="field-key">商户号</span>
                    <input
                      className="field mt-1.5 font-mono !text-[12.5px]"
                      placeholder={settings?.wechat.mchId || '1900000109'}
                      value={payForm.mchId}
                      onChange={(e) => setPayForm({ ...payForm, mchId: e.target.value })}
                    />
                  </label>
                  <label className="block">
                    <span className="field-key">AppID</span>
                    <input
                      className="field mt-1.5 font-mono !text-[12.5px]"
                      placeholder={settings?.wechat.appId || 'wx8888888888888888'}
                      value={payForm.wxAppId}
                      onChange={(e) => setPayForm({ ...payForm, wxAppId: e.target.value })}
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="field-key">证书序列号</span>
                  <input
                    className="field mt-1.5 font-mono !text-[12px]"
                    placeholder={settings?.wechat.serialNo || 'ABC123...'}
                    value={payForm.serialNo}
                    onChange={(e) => setPayForm({ ...payForm, serialNo: e.target.value })}
                  />
                </label>
                <label className="block">
                  <span className="field-key">
                    商户私钥 {settings?.wechat.hasPrivateKey ? `（已配置 ${settings.wechat.privateKeyTail}）` : ''}
                  </span>
                  <textarea
                    className="field mt-1.5 font-mono !text-[11.5px]"
                    rows={3}
                    placeholder={settings?.wechat.hasPrivateKey ? '留空表示不修改' : '-----BEGIN PRIVATE KEY-----'}
                    value={payForm.wxPrivateKey}
                    onChange={(e) => setPayForm({ ...payForm, wxPrivateKey: e.target.value })}
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="field-key">
                      APIv3 密钥 {settings?.wechat.hasApiV3Key ? '（已配置）' : ''}
                    </span>
                    <input
                      className="field mt-1.5 font-mono !text-[12px]"
                      type="password"
                      placeholder="32 位"
                      value={payForm.apiV3Key}
                      onChange={(e) => setPayForm({ ...payForm, apiV3Key: e.target.value })}
                    />
                  </label>
                  <label className="block">
                    <span className="field-key">
                      支付公钥 {settings?.wechat.hasPlatformPublicKey ? '（已配置）' : ''}
                    </span>
                    <input
                      className="field mt-1.5 font-mono !text-[12px]"
                      placeholder="回调验签用"
                      value={payForm.platformPublicKey}
                      onChange={(e) => setPayForm({ ...payForm, platformPublicKey: e.target.value })}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={savePayment}
              disabled={savingPay}
              className="btn btn-primary"
            >
              {savingPay ? '保存中…' : '保存支付配置'}
              {!savingPay ? <ArrowRight className="h-4 w-4" /> : null}
            </button>
            <span className="text-[11.5px] text-ink-faint">
              留空的字段不会被覆盖；想清空某个密钥就填 <code className="font-mono">__CLEAR__</code>。
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function animalName(id: string): string {
  return animalById(id as never).name;
}

export { STATUS_LABEL };
