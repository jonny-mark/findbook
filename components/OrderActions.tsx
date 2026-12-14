'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { OrderStatus } from '@/lib/types';
import { ArrowRight, Check, Info } from './Icons';

/**
 * 记录页上买家能做的几件事：
 *   搜索中 → 放弃搜索（赏金退回）
 *   已交付 → 下载猎物（24 小时有效）/ 申请售后
 *   售后中 → 去沟通页
 */
export function OrderActions({
  orderNo,
  status,
  downloadToken,
  downloadExpiresAt,
  fileLabel,
}: {
  orderNo: string;
  status: OrderStatus;
  downloadToken?: string;
  downloadExpiresAt?: string;
  fileLabel?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<'idle' | 'give-up' | 'after-sales'>('idle');
  const [reason, setReason] = useState('');
  const [wechat, setWechat] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const call = async (url: string, payload: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || '操作失败');
      setMode('idle');
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (status === 'searching') {
    if (mode === 'give-up') {
      return (
        <div className="rounded-sm border border-line bg-paper-soft/60 px-5 py-5">
          <div className="text-[13px] font-semibold text-ink-soft">放弃这次搜索？</div>
          <p className="mt-1.5 text-[11.5px] leading-[1.85] text-ink-mute">
            动物会立刻被叫回来，赏金原路退回。这个动作不可撤销。
          </p>
          <textarea
            className="field mt-3"
            rows={2}
            maxLength={500}
            placeholder="一句话原因（可留空）：忽然不想找了 / 已经在别处借到"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          {error ? <p className="mt-2 text-[12px] text-wine">{error}</p> : null}
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => call(`/api/orders/${orderNo}/give-up`, { reason })}
              className="btn btn-danger !px-4 !py-2.5 !text-[12.5px]"
            >
              {busy ? '处理中…' : '确认放弃，退回赏金'}
            </button>
            <button type="button" onClick={() => setMode('idle')} className="btn-quiet">
              让它继续找
            </button>
          </div>
        </div>
      );
    }
    return (
      <div className="rounded-sm border border-line bg-paper-soft/50 px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[13px] font-semibold text-ink-soft">等它回来</div>
            <p className="mt-1 text-[11.5px] leading-[1.8] text-ink-mute">
              搜索会消耗算力与网络，先让它跑完。中途反悔可以叫回来。
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMode('give-up')}
            className="btn btn-danger !px-4 !py-2.5 !text-[12.5px]"
          >
            放弃搜索
          </button>
        </div>
      </div>
    );
  }

  if (status === 'delivered') {
    const expires = downloadExpiresAt ? new Date(downloadExpiresAt) : null;
    const expired = expires ? expires.getTime() < Date.now() : false;
    return (
      <div className="space-y-4">
        <div className="rounded-sm border border-olive/25 bg-olive/[0.05] px-5 py-5">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-olive">
            <Check className="h-4 w-4" />
            猎物已归 · 下载链接 24 小时有效
          </div>
          {downloadToken && !expired ? (
            <a
              href={`/api/download/${downloadToken}`}
              className="btn btn-primary mt-4 w-full !py-3.5"
              download
            >
              下载猎物{fileLabel ? `（${fileLabel}）` : ''}
              <ArrowRight className="h-4 w-4" />
            </a>
          ) : (
            <p className="mt-3 rounded-sm border border-wine/25 bg-wine/[0.05] px-3 py-2.5 text-[11.5px] leading-[1.85] text-wine">
              下载链接已过期（有效期 24 小时）。可以申请售后，让猎户重新交付。
            </p>
          )}
          {expires ? (
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
              链接到期 ·{' '}
              {expires.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })}
            </p>
          ) : null}
        </div>

        {mode === 'after-sales' ? (
          <div className="rounded-sm border border-line bg-paper-soft/60 px-5 py-5">
            <div className="text-[13px] font-semibold text-ink-soft">申请售后</div>
            <p className="mt-1.5 text-[11.5px] leading-[1.85] text-ink-mute">
              写清楚哪里不满意（版本不对／缺章／档案信息有误……）。提交后搜索状态会变成「猎户审核中」。
            </p>
            <textarea
              className="field mt-3"
              rows={3}
              maxLength={800}
              placeholder="例如：档案里的出版社和我确认的版本不一致"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <input
              className="field mt-2"
              placeholder="微信号（方便猎户直接找你，可留空）"
              value={wechat}
              onChange={(e) => setWechat(e.target.value)}
              maxLength={60}
            />
            {error ? <p className="mt-2 text-[12px] text-wine">{error}</p> : null}
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  call(`/api/orders/${orderNo}/after-sales`, { reason, wechat })
                }
                className="btn btn-primary !px-5 !py-2.5 !text-[12.5px]"
              >
                {busy ? '提交中…' : '提交售后申请'}
              </button>
              <button type="button" onClick={() => setMode('idle')} className="btn-quiet">
                再想想
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-sm border border-line bg-paper-soft/50 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[13px] font-semibold text-ink-soft">档案里不是我想要的？</div>
                <p className="mt-1 text-[11.5px] leading-[1.8] text-ink-mute">
                  可以申请售后，由猎户审核后退回赏金。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMode('after-sales')}
                className="btn btn-ghost !px-4 !py-2.5 !text-[12.5px]"
              >
                申请售后
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (status === 'after_sales') {
    return (
      <div className="rounded-sm border border-wine/25 bg-wine/[0.05] px-5 py-5">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-wine">
          <Info className="h-4 w-4" />
          猎户审核中
        </div>
        <p className="mt-2 text-[12px] leading-[1.9] text-ink-mute">
          猎户会看你的留言并回复。留在沟通页里等，或者去补一句说明。
        </p>
        <Link href={`/orders/${orderNo}/after-sales`} className="btn btn-primary mt-4 w-full !py-3">
          进入售后沟通
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (status === 'awaiting_tip') {
    return (
      <Link href={`/pay/${orderNo}`} className="btn btn-primary w-full !py-4">
        去打赏，放它出门
        <ArrowRight className="h-4 w-4" />
      </Link>
    );
  }

  if (status === 'refunded' || status === 'failed' || status === 'gave_up') {
    return (
      <div className="rounded-sm border border-line bg-paper-soft/50 px-5 py-4">
        <div className="text-[13px] font-semibold text-ink-soft">赏金已退回</div>
        <p className="mt-1.5 text-[11.5px] leading-[1.85] text-ink-mute">
          1–3 个工作日到账（以支付宝／微信为准）。给你添麻烦了。
        </p>
        <Link href="/search" className="btn btn-ghost mt-4 w-full !py-2.5 !text-[12.5px]">
          再给一条线索
        </Link>
      </div>
    );
  }

  return null;
}
