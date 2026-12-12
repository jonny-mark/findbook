'use client';

import { useCallback, useEffect, useState } from 'react';
import { STATUS_LABEL } from '@/lib/status';
import { yuanLabel } from '@/lib/pricing';
import { formatDateTime } from '@/lib/format';
import type { Order, OrderStatus } from '@/lib/types';
import { Check, Info, Loupe } from './Icons';

const TOKEN_KEY = 'lamp-shelf-admin-token';

const FILTERS: { key: string; label: string }[] = [
  { key: '', label: '全部' },
  { key: 'refund_pending', label: '待处理' },
  { key: 'pending_payment', label: '待支付' },
  { key: 'paid', label: '已支付' },
  { key: 'delivered', label: '已交付' },
];

const ACTIONS: { key: string; label: string; tone?: 'primary' | 'danger' }[] = [
  { key: 'mark-paid', label: '确认收款', tone: 'primary' },
  { key: 'mark-delivered', label: '标记已交付', tone: 'primary' },
  { key: 'refund-approve', label: '同意退款', tone: 'primary' },
  { key: 'refund-reject', label: '驳回退款', tone: 'danger' },
  { key: 'cancel', label: '取消订单', tone: 'danger' },
];

interface Counts {
  total: number;
  refundPending: number;
  paid: number;
  revenue: number;
}

export function AdminPanel() {
  const [token, setToken] = useState('');
  const [authed, setAuthed] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [filter, setFilter] = useState('');
  const [keyword, setKeyword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [noteFor, setNoteFor] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const load = useCallback(
    async (tokenValue: string, nextFilter = filter, nextKeyword = keyword) => {
      if (!tokenValue) return;
      setBusy(true);
      setError(null);
      try {
        const query = new URLSearchParams();
        if (nextFilter) query.set('status', nextFilter);
        if (nextKeyword) query.set('q', nextKeyword);
        const res = await fetch(`/api/admin/orders?${query.toString()}`, {
          headers: { 'x-admin-token': tokenValue },
          cache: 'no-store',
        });
        const data = (await res.json()) as {
          orders?: Order[];
          counts?: Counts;
          error?: string;
        };
        if (!res.ok) throw new Error(data.error || '读取失败');
        setOrders(data.orders || []);
        setCounts(data.counts || null);
        setAuthed(true);
      } catch (err) {
        setError((err as Error).message);
        setAuthed(false);
      } finally {
        setBusy(false);
      }
    },
    [filter, keyword],
  );

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(TOKEN_KEY);
      if (saved) {
        setToken(saved);
        void load(saved, '', '');
      }
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitToken = (event: React.FormEvent) => {
    event.preventDefault();
    try {
      window.localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* ignore */
    }
    void load(token, filter, keyword);
  };

  const act = async (orderNo: string, action: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderNo}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-admin-token': token },
        body: JSON.stringify({ action, note }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || '操作失败');
      setNoteFor(null);
      setNote('');
      await load(token, filter, keyword);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const availableActions = (status: OrderStatus) => {
    switch (status) {
      case 'pending_payment':
        return ['mark-paid', 'cancel'];
      case 'paid':
        return ['mark-delivered', 'refund-approve'];
      case 'refund_pending':
        return ['refund-approve', 'refund-reject'];
      default:
        return [];
    }
  };

  if (!authed) {
    return (
      <form onSubmit={submitToken} className="catalog mx-auto max-w-[28rem] rounded-sm px-7 pb-8 pt-9">
        <div className="field-key">Restricted</div>
        <h2 className="mt-3 font-serif-cn text-[19px] font-semibold tracking-[0.06em] text-ink">
          后台入口
        </h2>
        <p className="mt-2.5 text-[12.5px] leading-[1.9] text-ink-mute">
          输入 <code className="rounded bg-paper-deep/70 px-1.5 py-[2px] font-mono text-[11.5px]">ADMIN_TOKEN</code>
          （在环境变量里配置）。
        </p>
        <input
          className="field mt-5 font-mono"
          type="password"
          placeholder="admin token"
          value={token}
          onChange={(e) => setToken(e.target.value)}
        />
        {error ? <p className="mt-3 text-[12px] text-wine">{error}</p> : null}
        <button type="submit" disabled={busy} className="btn btn-primary mt-5 w-full">
          {busy ? '校验中…' : '进入后台'}
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setFilter(item.key);
              void load(token, item.key, keyword);
            }}
            className={`rounded-full border px-4 py-[7px] text-[12px] tracking-[0.08em] transition-colors ${
              filter === item.key
                ? 'border-brass/60 bg-brass/10 text-brass-dark'
                : 'border-line bg-paper-soft/40 text-ink-mute hover:border-line-strong'
            }`}
          >
            {item.label}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <div className="relative">
            <Loupe className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
            <input
              className="field !py-2 !pl-9 !text-[12.5px]"
              placeholder="订单号 / 书名 / 联系方式"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void load(token, filter, keyword);
              }}
            />
          </div>
          <button type="button" onClick={() => void load(token, filter, keyword)} className="btn btn-ghost !px-4 !py-2 !text-[12px]">
            搜索
          </button>
        </div>
      </div>

      {counts ? (
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: '全部委托', value: String(counts.total), tone: '' },
            { label: '待处理退款', value: String(counts.refundPending), tone: 'text-wine' },
            { label: '正在找', value: String(counts.paid), tone: '' },
            { label: '已收费用', value: yuanLabel(counts.revenue), tone: 'text-brass-dark' },
          ].map((card) => (
            <div key={card.label} className="rounded-sm border border-line bg-paper-soft/50 px-4 py-3.5">
              <div className="field-key">{card.label}</div>
              <div className={`mt-1.5 font-serif-cn text-[19px] font-semibold ${card.tone || 'text-ink'}`}>
                {card.value}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {error ? (
        <div className="mt-5 rounded-sm border border-wine/30 bg-wine/[0.06] px-4 py-3 text-[12.5px] text-wine">
          {error}
        </div>
      ) : null}

      <div className="mt-6 space-y-4">
        {orders.length === 0 ? (
          <div className="rounded-sm border border-dashed border-line-strong/70 px-6 py-12 text-center">
            <p className="font-serif-cn text-[14px] text-ink-mute">这里还空着。</p>
          </div>
        ) : null}

        {orders.map((order) => (
          <div key={order.orderNo} className="catalog rounded-sm px-5 pb-5 pt-6 md:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[12.5px] tracking-[0.1em] text-ink">{order.orderNo}</span>
                <span className="pill border-line bg-paper-deep/40 text-[11px] text-ink-soft">
                  {STATUS_LABEL[order.status]}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-serif-cn text-[15px] font-semibold text-ink">
                  {yuanLabel(order.amount)}
                </span>
                <span className="font-mono text-[10px] tracking-[0.1em] text-ink-faint">
                  {formatDateTime(order.createdAt)}
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-[1.4fr_1fr]">
              <div>
                <ul className="space-y-1.5">
                  {order.items.map((item, index) => (
                    <li key={index} className="text-[12.5px] leading-[1.8] text-ink-soft">
                      <span className="mr-2 font-mono text-[10px] text-ink-faint">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {item.title || item.isbn || item.author || item.hint}
                      {item.isbn && item.title ? (
                        <span className="ml-2 font-mono text-[10.5px] text-ink-faint">{item.isbn}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
                {order.message ? (
                  <p className="mt-3 border-l border-line pl-3 text-[11.5px] leading-[1.8] text-ink-mute">
                    留言：{order.message}
                  </p>
                ) : null}
                {order.refund ? (
                  <p className="mt-3 rounded-sm border border-wine/20 bg-wine/[0.04] px-3 py-2 text-[11.5px] leading-[1.8] text-ink-soft">
                    退款原因：{order.refund.reason}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5 text-[11.5px]">
                {order.contact.email ? (
                  <div className="flex justify-between gap-3">
                    <span className="text-ink-faint">邮箱</span>
                    <span className="select-all text-ink-soft">{order.contact.email}</span>
                  </div>
                ) : null}
                {order.contact.wechat ? (
                  <div className="flex justify-between gap-3">
                    <span className="text-ink-faint">微信</span>
                    <span className="select-all text-ink-soft">{order.contact.wechat}</span>
                  </div>
                ) : null}
                {order.contact.phone ? (
                  <div className="flex justify-between gap-3">
                    <span className="text-ink-faint">手机</span>
                    <span className="select-all text-ink-soft">{order.contact.phone}</span>
                  </div>
                ) : null}
                {order.payment?.tradeNo ? (
                  <div className="flex justify-between gap-3">
                    <span className="text-ink-faint">渠道单号</span>
                    <span className="truncate font-mono text-[10px] text-ink-faint">{order.payment.tradeNo}</span>
                  </div>
                ) : null}
              </div>
            </div>

            {availableActions(order.status).length ? (
              <div className="mt-4 border-t border-line/70 pt-4">
                {noteFor === order.orderNo ? (
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      className="field !py-2 !text-[12.5px]"
                      placeholder="给读者的说明（可留空）"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      autoFocus
                    />
                    <div className="flex gap-2">
                      {availableActions(order.status).map((key) => {
                        const meta = ACTIONS.find((a) => a.key === key)!;
                        return (
                          <button
                            key={key}
                            type="button"
                            disabled={busy}
                            onClick={() => act(order.orderNo, key)}
                            className={`btn !px-3.5 !py-2 !text-[12px] ${
                              meta.tone === 'danger' ? 'btn-danger' : 'btn-primary'
                            }`}
                          >
                            {meta.label}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => {
                          setNoteFor(null);
                          setNote('');
                        }}
                        className="btn-quiet"
                      >
                        取消
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setNoteFor(order.orderNo);
                      setNote('');
                    }}
                    className="btn btn-ghost !px-4 !py-2 !text-[12px]"
                  >
                    处理这笔
                  </button>
                )}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-start gap-2.5 rounded-sm border border-dashed border-line-strong/60 px-5 py-4">
        <Info className="mt-[2px] h-3.5 w-3.5 shrink-0 text-ink-faint" />
        <p className="text-[11.5px] leading-[1.85] text-ink-faint">
          令牌保存在这台浏览器里。同意退款只会改状态，钱需要在支付宝/微信商户后台手动退；
          如果配置了真实支付渠道，支付成功与否由渠道回调决定，不需要在这里点「确认收款」。
        </p>
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={() => {
            window.localStorage.removeItem(TOKEN_KEY);
            setAuthed(false);
            setToken('');
          }}
          className="btn-quiet"
        >
          <Check className="h-3 w-3" />
          退出登录
        </button>
      </div>
    </div>
  );
}
