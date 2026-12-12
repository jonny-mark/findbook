'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Bookmark } from './Icons';

const RECENT_KEY = 'lamp-shelf-recent-orders';

function normalize(input: string): string {
  const raw = input.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const body = raw.startsWith('FB') ? raw.slice(2) : raw;
  if (body.length !== 12) return input.trim().toUpperCase();
  return `FB-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`;
}

export function OrderLookup() {
  const router = useRouter();
  const [value, setValue] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_KEY);
      if (raw) setRecent((JSON.parse(raw) as string[]).slice(0, 6));
    } catch {
      /* ignore */
    }
  }, []);

  const go = (event: React.FormEvent) => {
    event.preventDefault();
    const orderNo = normalize(value);
    if (!orderNo) {
      setError('把订单号填进来');
      return;
    }
    setError(null);
    router.push(`/orders/${encodeURIComponent(orderNo)}`);
  };

  return (
    <div className="catalog rounded-sm px-6 pb-8 pt-9 md:px-9">
      <div className="field-key">查询 · Retrieve</div>
      <h2 className="mt-3 font-serif-cn text-[20px] font-semibold tracking-[0.06em] text-ink">
        输入订单号
      </h2>
      <p className="mt-2.5 text-[12.5px] leading-[1.9] text-ink-mute">
        形如 <span className="font-mono text-ink-soft">FB-7K2M-9XQP-3T4A</span>。
        下单后那一页、以及支付成功页上都能看到。
      </p>

      <form onSubmit={go} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          className="field flex-1 !py-3.5 font-mono !text-[14px] tracking-[0.1em]"
          placeholder="FB-XXXX-XXXX-XXXX"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          spellCheck={false}
          autoCapitalize="characters"
        />
        <button type="submit" className="btn btn-primary !px-7">
          查看
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {error ? <p className="mt-3 text-[12px] text-wine">{error}</p> : null}

      {recent.length ? (
        <div className="mt-7 border-t border-line pt-5">
          <div className="field-key">最近查看</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {recent.map((orderNo) => (
              <Link
                key={orderNo}
                href={`/orders/${orderNo}`}
                className="flex items-center gap-2 rounded-full border border-line bg-paper-soft/60 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.08em] text-ink-soft transition-colors hover:border-brass/50 hover:text-brass-dark"
              >
                <Bookmark className="h-3 w-3 opacity-60" />
                {orderNo}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
