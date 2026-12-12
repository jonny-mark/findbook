'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { OrderStatus } from '@/lib/types';
import { ArrowRight, Check, Info } from './Icons';

const RECENT_KEY = 'lamp-shelf-recent-orders';

export function rememberOrder(orderNo: string) {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const next = [orderNo, ...list.filter((item) => item !== orderNo)].slice(0, 6);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* 隐私模式下 localStorage 可能不可用，忽略即可 */
  }
}

export function OrderActions({
  orderNo,
  status,
  justPaid,
}: {
  orderNo: string;
  status: OrderStatus;
  justPaid?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(Boolean(justPaid && status === 'pending_payment'));

  useEffect(() => {
    rememberOrder(orderNo);
  }, [orderNo]);

  // 从支付渠道跳回来时主动核对一次（异步通知可能还没到）
  useEffect(() => {
    if (!justPaid || status !== 'pending_payment') return;
    let cancelled = false;
    (async () => {
      try {
        await fetch(`/api/pay/${orderNo}/verify`, { method: 'POST' });
      } catch {
        /* 忽略，下面刷新页面即可 */
      }
      if (!cancelled) {
        setChecking(false);
        router.refresh();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [justPaid, orderNo, router, status]);

  const submitRefund = async () => {
    setError(null);
    if (reason.trim().length < 2) {
      setError('写一句退款原因吧，两个字就够');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/orders/${orderNo}/refund`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || '提交失败');
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (checking) {
    return (
      <div className="rounded-sm border border-line bg-paper-soft/60 px-5 py-4 text-[12.5px] text-ink-mute">
        正在向支付渠道确认这笔款项…
      </div>
    );
  }

  if (status === 'pending_payment') {
    return (
      <div className="space-y-4">
        <Link href={`/pay/${orderNo}`} className="btn btn-primary w-full !py-4">
          去支付
          <ArrowRight className="h-4 w-4" />
        </Link>
        <p className="text-[11.5px] leading-[1.85] text-ink-faint">
          订单在你付款前一直保留着。价格在下单时已经锁定。
        </p>
      </div>
    );
  }

  if (status === 'refund_pending') {
    return (
      <div className="rounded-sm border border-wine/25 bg-wine/[0.05] px-5 py-5">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-wine">
          <Info className="h-4 w-4" />
          退款申请已提交 · 待处理
        </div>
        <p className="mt-2.5 text-[12px] leading-[1.9] text-ink-mute">
          我看到后会核对，并在原支付渠道退回。处理完你也刷这一页就能看到结果，不需要再来问。
        </p>
      </div>
    );
  }

  if (status === 'refunded') {
    return (
      <div className="rounded-sm border border-olive/25 bg-olive/[0.05] px-5 py-4">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-olive">
          <Check className="h-4 w-4" />
          已退款
        </div>
        <p className="mt-2 text-[12px] leading-[1.9] text-ink-mute">
          款项已原路退回，到账时间以支付宝／微信为准（通常 1–3 个工作日）。
        </p>
      </div>
    );
  }

  if (status === 'refund_rejected') {
    return (
      <div className="rounded-sm border border-line bg-paper-soft/60 px-5 py-4">
        <div className="text-[13px] font-semibold text-ink-soft">退款申请未通过</div>
        <p className="mt-2 text-[12px] leading-[1.9] text-ink-mute">
          如有异议，可以直接回邮件或在馆内留言说明，我会重新核对。
        </p>
      </div>
    );
  }

  if (status === 'paid' || status === 'delivered') {
    return (
      <div className="rounded-sm border border-line bg-paper-soft/50 px-5 py-5">
        {!open ? (
          <>
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-[13px] font-semibold text-ink-soft">改变主意了？</div>
                <p className="mt-1 text-[11.5px] leading-[1.8] text-ink-mute">
                  已付款，可以申请退款，我会核对后原路退回。
                </p>
              </div>
              <button type="button" onClick={() => setOpen(true)} className="btn btn-danger !px-4 !py-2.5 !text-[12.5px]">
                申请退款
              </button>
            </div>
          </>
        ) : (
          <div>
            <div className="text-[13px] font-semibold text-ink-soft">申请退款</div>
            <textarea
              className="field mt-3"
              rows={3}
              placeholder="一句话说明原因就好，比如：已经自己找到了"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
            />
            {error ? <p className="mt-2 text-[12px] text-wine">{error}</p> : null}
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                onClick={submitRefund}
                disabled={busy}
                className="btn btn-primary !px-5 !py-2.5 !text-[12.5px]"
              >
                {busy ? '提交中…' : '提交退款申请'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setError(null);
                }}
                className="btn-quiet"
              >
                再想想
              </button>
            </div>
            <p className="mt-3 text-[11px] leading-[1.8] text-ink-faint">
              提交后订单状态会转为「待处理」。
            </p>
          </div>
        )}
      </div>
    );
  }

  return null;
}
