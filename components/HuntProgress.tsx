'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

function fmt(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m > 0 ? `${m} 分 ${String(s).padStart(2, '0')} 秒` : `${s} 秒`;
}

/**
 * 搜索进行中的进度条：把「还有多久回来」变成看得见的东西。
 * 到点了自动刷新一次页面，让服务端把猎物结算掉。
 */
export function HuntProgress({
  endsAt,
  startedAt,
  label,
}: {
  endsAt: string;
  startedAt: string;
  label: string;
}) {
  const router = useRouter();
  const [now, setNow] = useState(() => Date.now());
  const [refreshed, setRefreshed] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const start = new Date(startedAt).getTime();
  const end = new Date(endsAt).getTime();
  const total = Math.max(1, end - start);
  const remain = end - now;
  const progress = Math.min(100, Math.max(0, ((now - start) / total) * 100));

  useEffect(() => {
    if (remain <= 0 && !refreshed) {
      setRefreshed(true);
      const timer = setTimeout(() => router.refresh(), 1200);
      return () => clearTimeout(timer);
    }
  }, [remain, refreshed, router]);

  return (
    <div>
      <div className="flex items-baseline justify-between text-[12px]">
        <span className="text-ink-mute">{label}</span>
        <span className="font-mono text-[11px] text-brass-dark">
          {remain > 0 ? `还有 ${fmt(remain)}` : '正在叼回来…'}
        </span>
      </div>
      <div className="mt-2 h-[6px] w-full overflow-hidden rounded-full bg-paper-deep">
        <div
          className="h-full rounded-full transition-[width] duration-1000 ease-linear"
          style={{
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #C79A4E, #A9782F)',
          }}
        />
      </div>
    </div>
  );
}

/** 列表页：有正在搜的搜索时，定时让服务端重新结算一次 */
export function OrdersAutoRefresh({ active }: { active: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => router.refresh(), 12000);
    return () => clearInterval(timer);
  }, [active, router]);
  return null;
}
