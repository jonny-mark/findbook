'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ANIMALS } from '@/lib/animals';
import { AnimalTierCard } from './AnimalTier';
import { yuanLabel } from '@/lib/money';
import { ArrowRight, Check, Info } from './Icons';
import { site } from '@/data/site';
import type { BookMeta } from '@/lib/types';

export function TipClient({ book, refToken }: { book: BookMeta; refToken: string }) {
  const router = useRouter();
  const [animal, setAnimal] = useState(ANIMALS[2]?.id || ANIMALS[0].id);
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState({ email: '', wechat: '', phone: '' });
  const [disclaimer, setDisclaimer] = useState(false);
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const selected = useMemo(() => ANIMALS.find((a) => a.id === animal) || ANIMALS[0], [animal]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!disclaimer || !terms) {
      setError('请先阅读并勾选《免责声明》与《用户协议》');
      return;
    }
    if (!contact.email.trim() && !contact.wechat.trim() && !contact.phone.trim()) {
      setError('留一个联系方式吧，猎物叼回来得送到你手上');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ref: refToken,
          animal,
          message,
          contact,
          agreement: { disclaimer: true, terms: true },
        }),
      });
      const data = (await res.json()) as { payUrl?: string; error?: string };
      if (!res.ok || !data.payUrl) throw new Error(data.error || '创建委托失败');
      router.push(data.payUrl);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:items-start">
      <div className="space-y-9">
        {/* 挑伙计 */}
        <section>
          <div className="field-key">Step 02 · 挑一位伙计</div>
          <h2 className="mt-2 font-serif-cn text-[19px] font-semibold tracking-[0.06em] text-ink">
            打赏哪一档，就放谁出门
          </h2>
          <p className="mt-2.5 text-[12.5px] leading-[1.9] text-ink-mute">
            范围越大、鼻子越灵，回来得越快。打赏对应的是搜索本身消耗的算力、网络与时间。
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {ANIMALS.map((profile) => (
              <AnimalTierCard
                key={profile.id}
                animal={profile}
                selected={profile.id === animal}
                onSelect={setAnimal}
                compact
              />
            ))}
          </div>
        </section>

        {/* 留言 */}
        <section>
          <div className="field-key">Step 03 · 支付前留言</div>
          <h2 className="mt-2 font-serif-cn text-[19px] font-semibold tracking-[0.06em] text-ink">
            有什么想先交代的
          </h2>
          <p className="mt-2.5 text-[12.5px] leading-[1.9] text-ink-mute">
            这句会跟着订单一起送到猎户桌上，放猎之前他会先读一遍。可以不写。
          </p>
          <textarea
            className="field mt-4"
            rows={4}
            maxLength={1000}
            placeholder="比如：只要 EPUB；要 2017 年以后印的范晔译本；这是送人的礼物，想在周五之前拿到……"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <div className="mt-2 text-right font-mono text-[10px] text-ink-faint">
            {message.length} / 1000
          </div>
        </section>

        {/* 联系方式 */}
        <section>
          <div className="field-key">Step 04 · 怎么把猎物交给你</div>
          <h2 className="mt-2 font-serif-cn text-[19px] font-semibold tracking-[0.06em] text-ink">
            至少留一个联系方式
          </h2>
          <p className="mt-2.5 text-[12.5px] leading-[1.9] text-ink-mute">
            邮箱最快；微信慢一点，但都会看到。售后沟通也走这里。
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="field-key">邮箱</span>
              <input
                className="field mt-1.5"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={contact.email}
                onChange={(e) => setContact({ ...contact, email: e.target.value })}
                maxLength={120}
              />
            </label>
            <label className="block">
              <span className="field-key">微信</span>
              <input
                className="field mt-1.5"
                placeholder="微信号"
                value={contact.wechat}
                onChange={(e) => setContact({ ...contact, wechat: e.target.value })}
                maxLength={60}
              />
            </label>
            <label className="block">
              <span className="field-key">手机</span>
              <input
                className="field mt-1.5"
                placeholder="13800000000"
                inputMode="tel"
                value={contact.phone}
                onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                maxLength={30}
              />
            </label>
          </div>
        </section>

        {/* 协议 */}
        <section className="space-y-3">
          <label className="flex cursor-pointer items-start gap-3">
            <span className="relative mt-[2px] flex h-[18px] w-[18px] shrink-0 items-center justify-center">
              <input
                type="checkbox"
                checked={disclaimer}
                onChange={(e) => setDisclaimer(e.target.checked)}
                className="peer h-[18px] w-[18px] cursor-pointer appearance-none rounded-[2px] border border-line-strong bg-paper-soft checked:border-brass checked:bg-brass"
              />
              <Check className="pointer-events-none absolute h-3 w-3 text-paper-soft opacity-0 peer-checked:opacity-100" />
            </span>
            <span className="text-[12.5px] leading-[1.85] text-ink-mute">
              我已阅读并同意
              <Link
                href={site.legal.disclaimer.href}
                target="_blank"
                className="mx-1 text-brass-dark underline decoration-brass/40 underline-offset-4"
              >
                《免责声明》
              </Link>
              ：本服务只提供图书信息检索与获取渠道，不销售、不传播任何受版权保护的电子书文件。
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3">
            <span className="relative mt-[2px] flex h-[18px] w-[18px] shrink-0 items-center justify-center">
              <input
                type="checkbox"
                checked={terms}
                onChange={(e) => setTerms(e.target.checked)}
                className="peer h-[18px] w-[18px] cursor-pointer appearance-none rounded-[2px] border border-line-strong bg-paper-soft checked:border-brass checked:bg-brass"
              />
              <Check className="pointer-events-none absolute h-3 w-3 text-paper-soft opacity-0 peer-checked:opacity-100" />
            </span>
            <span className="text-[12.5px] leading-[1.85] text-ink-mute">
              我已阅读并同意
              <Link
                href={site.legal.terms.href}
                target="_blank"
                className="mx-1 text-brass-dark underline decoration-brass/40 underline-offset-4"
              >
                《用户协议》
              </Link>
              ：打赏仅对应检索咨询劳务，不与书籍文件或版权授权挂钩；仅作个人学习研究使用。
            </span>
          </label>
        </section>

        {error ? (
          <div className="rounded-sm border border-wine/30 bg-wine/[0.06] px-4 py-3 text-[12.5px] text-wine">
            {error}
          </div>
        ) : null}
      </div>

      {/* 汇总 */}
      <aside className="lg:sticky lg:top-[96px] space-y-4">
        <div className="catalog rounded-sm px-6 pb-7 pt-8">
          <div className="field-key">本次打赏 · Tip</div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-serif-cn text-[18px] text-brass-dark">¥</span>
            <span className="font-serif-cn text-[42px] font-semibold leading-none tracking-[-0.01em] text-ink">
              {(selected.price / 100).toFixed(2)}
            </span>
            <span className="text-[12px] text-ink-mute">/ 委托一单</span>
          </div>

          <dl className="mt-6 space-y-2.5 border-t border-line pt-5 text-[12.5px]">
            <div className="flex items-center justify-between">
              <dt className="text-ink-mute">派出</dt>
              <dd className="text-ink-soft">{selected.name}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-ink-mute">搜索范围</dt>
              <dd className="text-ink-soft">方圆 {selected.rangeKm} 公里</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-ink-mute">预计用时</dt>
              <dd className="text-ink-soft">{selected.minutes} 分钟</dd>
            </div>
          </dl>

          <ul className="mt-5 space-y-2.5 border-t border-line/70 pt-5">
            {[
              '搜索失败：全额退还赏金',
              '猎物叼回后：24 小时内可下载',
              '对交付物不满意：可申请售后',
              '支付前留言会一并送到猎户手上',
            ].map((line) => (
              <li key={line} className="flex items-start gap-2 text-[11.5px] leading-[1.8] text-ink-mute">
                <Check className="mt-[3px] h-3.5 w-3.5 shrink-0 text-olive" />
                {line}
              </li>
            ))}
          </ul>

          <button type="submit" disabled={busy} className="btn btn-primary mt-6 w-full !py-4">
            {busy ? '正在生成委托…' : `打赏 ${yuanLabel(selected.price)} 并放猎`}
            {!busy ? <ArrowRight className="h-4 w-4" /> : null}
          </button>

          <p className="mt-3 text-center font-mono text-[10px] tracking-[0.14em] text-ink-faint">
            next · 支付宝 / 微信支付
          </p>
        </div>

        <div className="flex items-start gap-2.5 rounded-sm border border-dashed border-line-strong/70 bg-paper-soft/40 px-4 py-3.5">
          <Info className="mt-[2px] h-3.5 w-3.5 shrink-0 text-ink-faint" />
          <p className="text-[11.5px] leading-[1.85] text-ink-faint">
            你已经确认过这本书的身份信息（书名、作者、出版社、ISBN、目录）。所以拿回赏金的唯一路径是「空手而归」或「售后成立」。
          </p>
        </div>
      </aside>
    </form>
  );
}
