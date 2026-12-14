'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatDateTime } from '@/lib/format';
import type { AfterSalesMessage } from '@/lib/types';
import { ArrowRight, Info } from './Icons';

/** 售后沟通：买家留言（留微信）+ 猎户回复，双方都看得见 */
export function AfterSalesChat({
  orderNo,
  messages,
  status,
  closed,
}: {
  orderNo: string;
  messages: AfterSalesMessage[];
  status: 'pending' | 'refunded' | 'rejected';
  closed: boolean;
}) {
  const router = useRouter();
  const [text, setText] = useState('');
  const [wechat, setWechat] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (closed) return;
    const timer = setInterval(() => router.refresh(), 15000);
    return () => clearInterval(timer);
  }, [closed, router]);

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!text.trim()) {
      setError('说点什么吧');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderNo}/after-sales`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text, wechat }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || '发送失败');
      setText('');
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="space-y-4">
        {messages.map((message, index) => {
          const mine = message.role === 'user';
          return (
            <div
              key={`${message.at}-${index}`}
              className={`flex gap-3 ${mine ? '' : 'flex-row-reverse'}`}
            >
              <span
                className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-serif-cn text-[13px] ${
                  mine ? 'bg-paper-deep text-ink-soft' : 'bg-brass/15 text-brass-dark'
                }`}
              >
                {mine ? '我' : '猎'}
              </span>
              <div className={`max-w-[calc(100%-3rem)] ${mine ? '' : 'text-right'}`}>
                <div
                  className={`inline-block rounded-sm border px-4 py-3 text-left text-[12.5px] leading-[1.9] ${
                    mine
                      ? 'border-line bg-paper-soft/70 text-ink-soft'
                      : 'border-brass/25 bg-brass/[0.06] text-ink-soft'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.text}</p>
                  {message.wechat ? (
                    <p className="mt-2 font-mono text-[10.5px] tracking-[0.08em] text-ink-faint">
                      微信 · {message.wechat}
                    </p>
                  ) : null}
                </div>
                <div className="mt-1.5 font-mono text-[9.5px] tracking-[0.12em] text-ink-faint">
                  {formatDateTime(message.at)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {closed ? (
        <div className="mt-8 rounded-sm border border-line bg-paper-soft/50 px-5 py-4">
          <div className="flex items-center gap-2 text-[12.5px] font-semibold text-ink-soft">
            <Info className="h-3.5 w-3.5" />
            {status === 'refunded'
              ? '这笔售后已经结案：猎户斥责了动物，并归还了打赏金。'
              : '这笔售后已经结案：猎户驳回了申请，交易完成。'}
          </div>
          <p className="mt-2 text-[11.5px] leading-[1.85] text-ink-mute">
            还有疑问就直接发邮件给猎户，会有人回。
          </p>
        </div>
      ) : (
        <form onSubmit={send} className="mt-8 rounded-sm border border-line bg-paper-soft/50 px-5 py-5">
          <div className="field-key">补充说明给猎户</div>
          <textarea
            className="field mt-3"
            rows={3}
            maxLength={800}
            placeholder="把情况说清楚一点，猎户看得懂就回得快"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              className="field flex-1"
              placeholder="微信号（方便猎户直接找到你）"
              value={wechat}
              onChange={(e) => setWechat(e.target.value)}
              maxLength={60}
            />
            <button type="submit" disabled={busy} className="btn btn-primary !px-6">
              {busy ? '发送中…' : '发送'}
              {!busy ? <ArrowRight className="h-4 w-4" /> : null}
            </button>
          </div>
          {error ? <p className="mt-2 text-[12px] text-wine">{error}</p> : null}
          <p className="mt-3 text-[11px] leading-[1.8] text-ink-faint">
            留言与微信只有你和猎户看得到，不会出现在公开页面上。页面每 15 秒自动刷新一次。
          </p>
        </form>
      )}
    </div>
  );
}
