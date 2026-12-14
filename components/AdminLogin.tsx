'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Info } from './Icons';

export function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || '登录失败');
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="catalog mx-auto max-w-[26rem] rounded-sm px-7 pb-8 pt-9">
      <div className="field-key">Restricted · 猎户小屋</div>
      <h1 className="mt-3 font-serif-cn text-[20px] font-semibold tracking-[0.08em] text-ink">
        这里是柜台后面
      </h1>
      <p className="mt-2.5 text-[12.5px] leading-[1.9] text-ink-mute">
        账号密码在环境变量 <code className="font-mono">ADMIN_USERNAME</code> /{' '}
        <code className="font-mono">ADMIN_PASSWORD</code> 里。
      </p>

      <label className="mt-6 block">
        <span className="field-key">账号</span>
        <input
          className="field mt-1.5 font-mono"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          maxLength={60}
        />
      </label>
      <label className="mt-3 block">
        <span className="field-key">密码</span>
        <input
          className="field mt-1.5 font-mono"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          maxLength={120}
        />
      </label>

      {error ? <p className="mt-3 text-[12px] text-wine">{error}</p> : null}

      <button type="submit" disabled={busy} className="btn btn-primary mt-5 w-full !py-3.5">
        {busy ? '核验中…' : '进小屋'}
        {!busy ? <ArrowRight className="h-4 w-4" /> : null}
      </button>

      <div className="mt-5 flex items-start gap-2.5 rounded-sm border border-dashed border-line-strong/70 px-3.5 py-3">
        <Info className="mt-[2px] h-3.5 w-3.5 shrink-0 text-ink-faint" />
        <p className="text-[11px] leading-[1.8] text-ink-faint">
          这个入口不在任何导航里。登录状态保持 12 小时，刷新页面不用重新输密码。
        </p>
      </div>
    </form>
  );
}
