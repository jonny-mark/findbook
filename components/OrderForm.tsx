'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { quoteFor, yuanLabel, PRICING } from '@/lib/pricing';
import { ArrowRight, Check, Info } from './Icons';

interface ItemDraft {
  title: string;
  isbn: string;
  author: string;
  hint: string;
}

const emptyItem = (): ItemDraft => ({ title: '', isbn: '', author: '', hint: '' });
const isFilled = (item: ItemDraft) =>
  Boolean(item.title.trim() || item.isbn.trim() || item.author.trim() || item.hint.trim());

export function OrderForm() {
  const router = useRouter();
  const [items, setItems] = useState<ItemDraft[]>([emptyItem()]);
  const [contact, setContact] = useState({ email: '', wechat: '', phone: '' });
  const [message, setMessage] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const filledCount = Math.max(1, items.filter(isFilled).length);
  const quote = useMemo(() => quoteFor(filledCount), [filledCount]);

  const updateItem = (index: number, patch: Partial<ItemDraft>) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const addItem = () => {
    if (items.length >= PRICING.maxBooks) return;
    setItems((prev) => [...prev, emptyItem()]);
  };

  const removeItem = (index: number) => {
    setItems((prev) => (prev.length === 1 ? [emptyItem()] : prev.filter((_, i) => i !== index)));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const payloadItems = items.filter(isFilled).map((item) => ({
      title: item.title,
      isbn: item.isbn,
      author: item.author,
      hint: item.hint,
    }));

    if (!payloadItems.length) {
      setError('至少写下一本书的书名、书号或一点线索');
      return;
    }
    if (!contact.email.trim() && !contact.wechat.trim() && !contact.phone.trim()) {
      setError('留一个联系方式吧，不然找到了也没法交给你');
      return;
    }
    if (!agreed) {
      setError('请先确认你了解费用性质');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ items: payloadItems, contact, message }),
      });
      const data = (await res.json()) as { orderNo?: string; error?: string };
      if (!res.ok || !data.orderNo) {
        throw new Error(data.error || '下单失败了，稍后再试');
      }
      router.push(`/pay/${data.orderNo}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
      <div className="space-y-10">
        {/* 书籍 */}
        <section>
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="field-key">01 · 你要找的书</div>
              <h2 className="mt-2 font-serif-cn text-[19px] font-semibold tracking-[0.06em] text-ink">
                一本书，一行
              </h2>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
              {items.length} / {PRICING.maxBooks}
            </span>
          </div>

          <p className="mt-3 text-[12.5px] leading-[1.9] text-ink-mute">
            只知道书名？只写书名。只有一串书号？只写书号。都不是问题。
          </p>

          <div className="mt-6 space-y-4">
            {items.map((item, index) => (
              <div key={index} className="catalog rounded-sm px-5 pb-5 pt-6 md:px-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.22em] text-brass">
                    第 {String(index + 1).padStart(2, '0')} 本
                  </span>
                  {items.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint transition-colors hover:text-wine"
                    >
                      移除
                    </button>
                  ) : null}
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  <label className="block md:col-span-1">
                    <span className="field-key">书名</span>
                    <input
                      className="field mt-1.5"
                      placeholder="百年孤独"
                      value={item.title}
                      onChange={(e) => updateItem(index, { title: e.target.value })}
                      maxLength={120}
                    />
                  </label>
                  <label className="block">
                    <span className="field-key">书号 / ISBN</span>
                    <input
                      className="field mt-1.5"
                      placeholder="9787544253994"
                      value={item.isbn}
                      onChange={(e) => updateItem(index, { isbn: e.target.value })}
                      maxLength={60}
                    />
                  </label>
                  <label className="block">
                    <span className="field-key">作者 / 译者</span>
                    <input
                      className="field mt-1.5"
                      placeholder="加西亚·马尔克斯"
                      value={item.author}
                      onChange={(e) => updateItem(index, { author: e.target.value })}
                      maxLength={80}
                    />
                  </label>
                </div>

                <label className="mt-3 block">
                  <span className="field-key">其他线索 · 选填</span>
                  <textarea
                    className="field mt-1.5 !min-h-[64px]"
                    rows={2}
                    placeholder="版本、出版社、出版年份、封面颜色、在哪儿见过…… 写得越具体越好"
                    value={item.hint}
                    onChange={(e) => updateItem(index, { hint: e.target.value })}
                    maxLength={300}
                  />
                </label>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addItem}
            disabled={items.length >= PRICING.maxBooks}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-sm border border-dashed border-line-strong py-3 text-[13px] tracking-[0.06em] text-ink-mute transition-colors duration-300 hover:border-brass/60 hover:text-brass-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            + 再委托一本
          </button>
        </section>

        {/* 联系方式 */}
        <section>
          <div className="field-key">02 · 怎么联系你</div>
          <h2 className="mt-2 font-serif-cn text-[19px] font-semibold tracking-[0.06em] text-ink">
            至少留一个
          </h2>
          <p className="mt-3 text-[12.5px] leading-[1.9] text-ink-mute">
            找到书之后，我按这里的方式交付。邮箱最快；微信慢一点，但都会看到。
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="field-key">邮箱</span>
              <input
                className="field mt-1.5"
                type="email"
                placeholder="you@example.com"
                value={contact.email}
                onChange={(e) => setContact({ ...contact, email: e.target.value })}
                maxLength={120}
                autoComplete="email"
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
                value={contact.phone}
                onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                maxLength={30}
                inputMode="tel"
              />
            </label>
          </div>
        </section>

        {/* 支付前留言 */}
        <section>
          <div className="field-key">03 · 支付前留言</div>
          <h2 className="mt-2 font-serif-cn text-[19px] font-semibold tracking-[0.06em] text-ink">
            你有什么想先说的
          </h2>
          <p className="mt-3 text-[12.5px] leading-[1.9] text-ink-mute">
            这一句会跟着订单一起送到我桌上，我在动手找之前会先读一遍。可以不写。
          </p>
          <textarea
            className="field mt-5"
            rows={4}
            placeholder="比如：只要 EPUB；要 2021 年以后的版本；这是我送人的礼物，希望在周五前拿到……"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={1000}
          />
          <div className="mt-2 text-right font-mono text-[10px] text-ink-faint">
            {message.length} / 1000
          </div>
        </section>

        {/* 确认 */}
        <section>
          <label className="flex cursor-pointer items-start gap-3">
            <span className="relative mt-[2px] flex h-[18px] w-[18px] shrink-0 items-center justify-center">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="peer h-[18px] w-[18px] cursor-pointer appearance-none rounded-[2px] border border-line-strong bg-paper-soft checked:border-brass checked:bg-brass"
              />
              <Check className="pointer-events-none absolute h-3 w-3 text-paper-soft opacity-0 peer-checked:opacity-100" />
            </span>
            <span className="text-[12.5px] leading-[1.85] text-ink-mute">
              我了解：这笔费用是<span className="text-ink-soft">帮我找到这本书的劳务费</span>
              ，不是书款；如果确认找不到，费用全额退还。我也了解数字内容的使用需符合当地法律与版权要求。
            </span>
          </label>

          {error ? (
            <div className="mt-5 rounded-sm border border-wine/30 bg-wine/[0.06] px-4 py-3 text-[12.5px] text-wine">
              {error}
            </div>
          ) : null}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button type="submit" disabled={busy} className="btn btn-primary flex-1 !py-4">
              {busy ? '正在生成委托单…' : `生成委托单 · ${yuanLabel(quote.total)}`}
              {!busy ? <ArrowRight className="h-4 w-4" /> : null}
            </button>
            <span className="text-[11.5px] leading-[1.7] text-ink-faint sm:max-w-[13rem]">
              下一步选择支付宝或微信付款，付款页可以随时回来。
            </span>
          </div>
        </section>
      </div>

      {/* 右侧：报价 */}
      <aside className="lg:sticky lg:top-[96px]">
        <div className="catalog rounded-sm px-6 pb-7 pt-8">
          <div className="field-key">报价单 · Quotation</div>
          <div className="mt-5 flex items-baseline gap-2">
            <span className="font-serif-cn text-[18px] text-brass-dark">¥</span>
            <span className="font-serif-cn text-[42px] font-semibold leading-none tracking-[-0.01em] text-ink">
              {(quote.total / 100).toFixed(2)}
            </span>
            <span className="text-[12px] text-ink-mute">/ {quote.count} 本</span>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-line pt-5">
            {quote.groups.map((group) => (
              <div key={group.label} className="flex items-center justify-between text-[12.5px]">
                <span className="text-ink-mute">
                  {group.label}
                  <span className="ml-1.5 font-mono text-[10.5px] text-ink-faint">
                    ×{group.qty}
                  </span>
                </span>
                <span className="font-mono text-ink-soft">{yuanLabel(group.subtotal)}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
            <span className="text-[12.5px] text-ink-soft">合计</span>
            <span className="font-serif-cn text-[18px] font-semibold text-ink">
              {yuanLabel(quote.total)}
            </span>
          </div>

          <ul className="mt-6 space-y-2.5 border-t border-line/70 pt-5">
            {[
              '价格随本数自动变化，多本更省',
              '付款前可留言交代细节',
              '确认找不到，全额退款',
              '付款后可申请退款，状态「待处理」',
            ].map((line) => (
              <li key={line} className="flex items-start gap-2 text-[12px] leading-[1.8] text-ink-mute">
                <Check className="mt-[3px] h-3.5 w-3.5 shrink-0 text-olive" />
                {line}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-sm border border-dashed border-line-strong/80 bg-paper-soft/40 px-4 py-3.5">
          <Info className="mt-[2px] h-3.5 w-3.5 shrink-0 text-ink-faint" />
          <p className="text-[11.5px] leading-[1.8] text-ink-faint">
            空白行不计费。只有真正写下了线索的书，才会算进报价。
          </p>
        </div>
      </aside>
    </form>
  );
}
