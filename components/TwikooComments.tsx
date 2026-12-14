'use client';

import { useEffect, useRef, useState } from 'react';
import { site } from '@/data/site';

const TWIKOO_CDN = 'https://cdn.jsdelivr.net/npm/twikoo@1/dist/twikoo.min.js';

type TwikooFn = {
  init: (options: Record<string, unknown>) => Promise<void>;
};

/**
 * Twikoo 留言区。
 * - 配了 NEXT_PUBLIC_TWIKOO_ENV_ID（CloudBase 环境 ID），或
 *   NEXT_PUBLIC_TWIKOO_ENDPOINT（自建 / 云托管的完整函数地址）时自动加载。
 * - 没配的时候不报错、不白屏，而是给一张「还没接通」的说明卡。
 */
export function TwikooComments() {
  const holder = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'failed'>('idle');
  const target = site.twikoo.endpoint || site.twikoo.envId;

  useEffect(() => {
    if (!target) return;
    let cancelled = false;
    setState('loading');

    const mount = async () => {
      const win = window as unknown as { twikoo?: TwikooFn };
      if (!win.twikoo) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = TWIKOO_CDN;
          script.async = true;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('twikoo cdn 加载失败'));
          document.body.appendChild(script);
        }).catch(() => {
          throw new Error('twikoo cdn 加载失败');
        });
      }
      if (cancelled || !holder.current) return;
      await (window as unknown as { twikoo: TwikooFn }).twikoo.init({
        envId: target,
        el: holder.current,
        path: window.location.pathname,
        lang: 'zh-CN',
        onCommentLoaded: () => setState('ready'),
      });
      if (!cancelled) setState('ready');
    };

    mount().catch(() => {
      if (!cancelled) setState('failed');
    });

    return () => {
      cancelled = true;
    };
  }, [target]);

  if (!target) {
    return (
      <div className="catalog rounded-sm p-8 md:p-10">
        <div className="field-key">留言区 · 尚未接通</div>
        <p className="mt-4 font-serif-cn text-[16px] leading-[1.9] text-ink-soft">
          馆里的留言板还在装订中，很快就上架。
        </p>
        <p className="mt-2 max-w-[34rem] text-[13px] leading-[1.95] text-ink-mute">
          在那之前，想找书可以直接{' '}
          <a href="/find" className="text-brass-dark underline decoration-brass/40 underline-offset-4">
            填一张搜索记录
          </a>
          ，或者发邮件到 {site.contact.email}。
        </p>
        <div className="mt-6 rounded-sm border border-dashed border-line-strong/70 bg-paper-deep/25 px-4 py-3">
          <p className="text-[11px] leading-[1.85] text-ink-faint">
            站长留意：部署好 Twikoo 云函数后，把环境 ID 填进{' '}
            <code className="rounded bg-paper-deep/70 px-1.5 py-[2px] font-mono text-[11px] text-ink-soft">
              NEXT_PUBLIC_TWIKOO_ENV_ID
            </code>
            （自建则填{' '}
            <code className="rounded bg-paper-deep/70 px-1.5 py-[2px] font-mono text-[11px] text-ink-soft">
              NEXT_PUBLIC_TWIKOO_ENDPOINT
            </code>
            ），刷新后留言板就会出现在这里。步骤见 README 的「Twikoo」一节。
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {state === 'loading' ? (
        <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.24em] text-ink-faint">
          留言板装订中…
        </div>
      ) : null}
      {state === 'failed' ? (
        <div className="mb-4 rounded-sm border border-wine/25 bg-wine/5 px-4 py-3 text-[12.5px] text-wine">
          留言板没加载出来，可能是网络或 Twikoo 配置问题。你也可以直接发邮件给{' '}
          {site.contact.email}。
        </div>
      ) : null}
      <div ref={holder} className="twikoo" />
    </div>
  );
}
