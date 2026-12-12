'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { yuanLabel } from '@/lib/pricing';
import { ArrowRight, Check, Info } from './Icons';

type Provider = 'alipay' | 'wechat';

export function PayPanel({
  orderNo,
  amount,
  alipayEnabled,
  wechatEnabled,
  demo,
}: {
  orderNo: string;
  amount: number;
  alipayEnabled: boolean;
  wechatEnabled: boolean;
  demo: boolean;
}) {
  const router = useRouter();
  const [provider, setProvider] = useState<Provider>(alipayEnabled ? 'alipay' : 'wechat');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'idle' | 'wechat' | 'demo'>('idle');
  const [qr, setQr] = useState<string | null>(null);
  const [paid, setPaid] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = () => {
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
    }
  };

  const startPolling = () => {
    stopPolling();
    timer.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/pay/${orderNo}/status`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as { status: string };
        if (data.status !== 'pending_payment') {
          stopPolling();
          setPaid(true);
          router.push(`/orders/${orderNo}?paid=1`);
        }
      } catch {
        /* 网络抖动时就当没发生，下一轮再查 */
      }
    }, 3000);
  };

  useEffect(() => stopPolling, []);

  const startPayment = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/pay/${orderNo}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ provider }),
      });
      const data = (await res.json()) as {
        mode?: string;
        url?: string;
        qr?: string;
        error?: string;
        status?: string;
      };

      if (res.status === 409) {
        router.push(`/orders/${orderNo}`);
        return;
      }
      if (!res.ok || !data.mode) throw new Error(data.error || '发起支付失败');

      if (data.mode === 'alipay' && data.url) {
        window.location.href = data.url;
        return;
      }
      if (data.mode === 'wechat' && data.qr) {
        setQr(data.qr);
        setMode('wechat');
        startPolling();
        return;
      }
      if (data.mode === 'demo') {
        setMode('demo');
        return;
      }
      throw new Error('支付通道返回了意外的结果');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const confirmDemo = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/pay/${orderNo}/demo`, { method: 'POST' });
      const data = (await res.json()) as { status?: string; error?: string };
      if (!res.ok) throw new Error(data.error || '演示支付失败');
      setPaid(true);
      router.push(`/orders/${orderNo}?paid=1`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  const anyLive = alipayEnabled || wechatEnabled;

  return (
    <div className="catalog rounded-sm px-6 pb-8 pt-8 md:px-8">
      <div className="flex items-center justify-between">
        <span className="field-key">支付 · Checkout</span>
        <span className="font-serif-cn text-[15px] text-ink-soft">
          应付 <span className="text-[19px] font-semibold text-ink">{yuanLabel(amount)}</span>
        </span>
      </div>

      {anyLive ? (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={!alipayEnabled}
              onClick={() => {
                setProvider('alipay');
                setMode('idle');
                setQr(null);
                stopPolling();
              }}
              className={`flex items-center justify-center gap-2.5 rounded-sm border py-4 text-[13.5px] tracking-[0.06em] transition-all duration-300 ${
                provider === 'alipay'
                  ? 'border-brass/60 bg-brass/[0.08] text-brass-dark'
                  : 'border-line bg-paper-soft/50 text-ink-mute hover:border-line-strong'
              } disabled:cursor-not-allowed disabled:opacity-40`}
            >
              <span className="text-[15px]">支</span> 支付宝
            </button>
            <button
              type="button"
              disabled={!wechatEnabled}
              onClick={() => {
                setProvider('wechat');
                setMode('idle');
                setQr(null);
                stopPolling();
              }}
              className={`flex items-center justify-center gap-2.5 rounded-sm border py-4 text-[13.5px] tracking-[0.06em] transition-all duration-300 ${
                provider === 'wechat'
                  ? 'border-olive/60 bg-olive/[0.08] text-olive'
                  : 'border-line bg-paper-soft/50 text-ink-mute hover:border-line-strong'
              } disabled:cursor-not-allowed disabled:opacity-40`}
            >
              <span className="text-[15px]">微</span> 微信支付
            </button>
          </div>

          {mode === 'wechat' && qr ? (
            <div className="mt-7 flex flex-col items-center">
              <div className="rounded-sm border border-line bg-paper-soft p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qr} alt="微信支付二维码" className="h-[196px] w-[196px]" />
              </div>
              <p className="mt-4 text-center text-[12.5px] leading-[1.8] text-ink-mute">
                用微信扫一扫付款
                <br />
                付款完成后这一页会自动跳转
              </p>
              <div className="mt-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
                <span className="relative flex h-[6px] w-[6px]">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-olive opacity-60" />
                  <span className="relative inline-flex h-[6px] w-[6px] rounded-full bg-olive" />
                </span>
                等待支付
              </div>
            </div>
          ) : null}

          {mode !== 'wechat' ? (
            <button
              type="button"
              onClick={startPayment}
              disabled={busy || (provider === 'alipay' ? !alipayEnabled : !wechatEnabled)}
              className="btn btn-primary mt-6 w-full !py-4"
            >
              {busy ? '正在打开收银台…' : `用${provider === 'alipay' ? '支付宝' : '微信'}支付 ${yuanLabel(amount)}`}
              {!busy ? <ArrowRight className="h-4 w-4" /> : null}
            </button>
          ) : (
            <button
              type="button"
              onClick={startPayment}
              className="mt-6 w-full text-center font-mono text-[10.5px] uppercase tracking-[0.2em] text-ink-faint underline decoration-line underline-offset-4"
            >
              刷新二维码
            </button>
          )}
        </>
      ) : null}

      {demo ? (
        <div className={`${anyLive ? 'mt-7 border-t border-line pt-6' : 'mt-6'}`}>
          <div className="flex items-start gap-2.5 rounded-sm border border-dashed border-brass/40 bg-brass/[0.06] px-4 py-3.5">
            <Info className="mt-[2px] h-3.5 w-3.5 shrink-0 text-brass-dark" />
            <div className="text-[11.5px] leading-[1.85] text-ink-soft">
              <span className="font-semibold">演示沙箱模式</span>
              ：还没有配置支付宝／微信商户号，所以这里用模拟支付跑通流程。
              订单、留言、退款都会真的写进数据库；接入真实密钥后这一块自动消失。
            </div>
          </div>
          <button
            type="button"
            onClick={confirmDemo}
            disabled={busy || paid}
            className="btn btn-primary mt-4 w-full !py-4"
          >
            {paid ? '已支付，正在跳转…' : `模拟支付 ${yuanLabel(amount)}`}
            {!paid ? <Check className="h-4 w-4" /> : null}
          </button>
        </div>
      ) : null}

      {!anyLive && !demo ? (
        <div className="mt-6 rounded-sm border border-wine/25 bg-wine/[0.05] px-4 py-3.5 text-[12.5px] leading-[1.85] text-wine">
          还没有配置可用的支付通道。请在环境变量里填入支付宝或微信支付参数，或临时开启
          PAYMENT_DEMO=true 试用流程。
        </div>
      ) : null}

      {error ? (
        <div className="mt-5 rounded-sm border border-wine/30 bg-wine/[0.06] px-4 py-3 text-[12.5px] text-wine">
          {error}
        </div>
      ) : null}

      <p className="mt-6 text-[11px] leading-[1.8] text-ink-faint">
        支付即表示你已阅读页脚免责声明：这是一笔寻书劳务费，不是书款。
      </p>
    </div>
  );
}
