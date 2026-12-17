import { createHmac, timingSafeEqual, randomBytes } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { animalById, HUNTER } from './animals';
import { channelsFor } from './books';
import { yuanLabel } from './money';
import type { Order } from './types';
import { absoluteUrl } from './util';
import { fetchPublicDomainFile } from './publicDomain';
import { TOC_LEVEL_ONE, tocPageNumbers } from './toc';

const RETENTION_DAYS = Number(process.env.FILE_RETENTION_DAYS || 7);
const DOWNLOAD_HOURS = Number(process.env.DOWNLOAD_TTL_HOURS || 24);

function dataDir(): string {
  const base = process.env.ORDER_DATA_DIR || '.data';
  return path.isAbsolute(base) ? base : path.join(process.cwd(), base);
}

export function filesDir(): string {
  return path.join(dataDir(), 'files');
}

function ownFilesDir(): string {
  return path.join(dataDir(), 'own');
}

function secret(): string {
  return (
    process.env.DOWNLOAD_SECRET ||
    process.env.APP_SECRET ||
    process.env.ADMIN_PASSWORD ||
    'lamp-and-shelf-dev-secret'
  );
}

export function signDownloadToken(orderNo: string, expiresAt: number): string {
  const payload = `${orderNo}.${expiresAt}`;
  const sig = createHmac('sha256', secret()).update(payload).digest('base64url').slice(0, 32);
  return `${Buffer.from(payload, 'utf8').toString('base64url')}.${sig}`;
}

export function verifyDownloadToken(token: string): { orderNo: string; expiresAt: number } | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  let payload: string;
  try {
    payload = Buffer.from(encoded, 'base64url').toString('utf8');
  } catch {
    return null;
  }
  const expected = createHmac('sha256', secret()).update(payload).digest('base64url').slice(0, 32);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  const [orderNo, exp] = payload.split('.');
  const expiresAt = Number(exp);
  if (!orderNo || !Number.isFinite(expiresAt)) return null;
  return { orderNo, expiresAt };
}

function esc(value: string | number | undefined | null): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 《寻书档案》：这本书的全部身份信息 + 合法获取渠道 */
export function buildDossierHtml(order: Order): string {
  const book = order.book;
  const animal = animalById(order.animal);
  const channels = book.channels?.length ? book.channels : channelsFor(book);
  const now = new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' });

  const tocLines = book.toc || [];
  const pages = tocPageNumbers(`${book.title}|${book.publisher || ''}`, tocLines.length);
  const tocRows = tocLines
    .map(
      (line, i) =>
        `<div class="trow${TOC_LEVEL_ONE.test(line) ? ' thead' : ''}"><span>${esc(line)}</span><i></i><b>${pages[i]}</b></div>`,
    )
    .join('');

  const channelItems = channels
    .map(
      (c) =>
        `<li><span class="tag">${esc(
          c.kind === 'public-domain'
            ? '公版全文'
            : c.kind === 'borrow'
              ? '借阅'
              : c.kind === 'library'
                ? '馆藏'
                : '正版',
        )}</span><a href="${esc(c.url)}" target="_blank" rel="noreferrer">${esc(c.label)}</a>${
          c.note ? `<em>${esc(c.note)}</em>` : ''
        }</li>`,
    )
    .join('');

  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>寻书档案 · ${esc(book.title)}</title>
<style>
  :root{--paper:#f7f2e7;--ink:#211c17;--mute:#7c6f5d;--line:#e0d5c0;--brass:#a9782f}
  *{box-sizing:border-box}
  body{margin:0;background:var(--paper);color:var(--ink);
       font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Songti SC",serif;
       line-height:1.85;padding:48px 22px}
  .sheet{max-width:720px;margin:0 auto;background:#fdfaf3;border:1px solid var(--line);
         padding:52px 48px;box-shadow:0 20px 50px -30px rgba(33,28,23,.4)}
  .kicker{font:10px/1.6 ui-monospace,monospace;letter-spacing:.3em;text-transform:uppercase;color:var(--mute)}
  h1{font-size:30px;line-height:1.35;margin:14px 0 6px;letter-spacing:.02em}
  .by{color:var(--mute);font-size:14px}
  .rule{height:1px;background:linear-gradient(90deg,var(--line),transparent);margin:26px 0}
  table{width:100%;border-collapse:collapse;font-size:13.5px}
  th,td{text-align:left;padding:9px 0;border-bottom:1px solid #ece3d3;vertical-align:top}
  th{width:96px;color:var(--mute);font-weight:400;font:11px/2 ui-monospace,monospace;letter-spacing:.16em}
  h2{font-size:15px;letter-spacing:.08em;margin:34px 0 10px}
  ol,ul{padding-left:0;list-style:none;margin:0}
  li{font-size:13.5px;padding:7px 0;border-bottom:1px dotted #e6dbc8;display:flex;gap:12px;align-items:baseline}
  li .n{font:10px/1 ui-monospace,monospace;color:var(--brass);min-width:22px}
  li .tag{font:10px/1 ui-monospace,monospace;color:var(--brass);border:1px solid #e3d3b4;
          border-radius:2px;padding:3px 6px;min-width:52px;text-align:center}
  li a{color:#6f4d1c;text-decoration:none;border-bottom:1px solid #ddc9a3;word-break:break-all}
  li em{color:var(--mute);font-style:normal;font-size:12px}
  .scan{display:block;margin-top:12px;border:1px solid #dbcdb0;border-radius:2px;overflow:hidden;background:#faf4e7}
  .scan img{display:block;width:100%;height:auto}
  .scan-note{margin:6px 0 0;font:9px/1.6 ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:#a8977c}
  .toc-page{margin-top:14px;padding:20px 22px 12px 26px;border:1px solid #dbcdb0;border-radius:2px;
    background:radial-gradient(120% 90% at 50% 0%,#fffdf6,#faf4e7 55%,#f4ebd9);
    box-shadow:inset 0 -18px 30px -22px rgba(120,100,70,.35),0 10px 24px -20px rgba(33,28,23,.5)}
  .toc-run{display:flex;justify-content:space-between;gap:12px;font:8.5px/1.6 ui-monospace,monospace;
    letter-spacing:.22em;text-transform:uppercase;color:#a8977c}
  .toc-head{text-align:center;font-family:"Songti SC",serif;font-size:14.5px;letter-spacing:.55em;color:#4a4237;margin:12px 0 10px}
  .toc-head i{display:block;width:46%;height:3px;margin:9px auto 0;border-top:1px solid rgba(140,120,90,.55);border-bottom:1px solid rgba(140,120,90,.3)}
  .trow{display:flex;align-items:baseline;gap:6px;font-size:12.5px;line-height:1.8;color:#3b342b}
  .trow.thead{font-weight:600;font-size:13px;color:#211c17;margin-top:4px}
  .trow span{flex:0 1 auto;max-width:84%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .trow i{flex:1 1 auto;min-width:10px;align-self:flex-end;margin-bottom:5px;border-bottom:1px dotted rgba(130,112,84,.5)}
  .trow b{flex:none;font-weight:400;font-size:11px;color:#7c6f5d;min-width:1.7rem;text-align:right}
  .toc-note{display:flex;justify-content:space-between;margin-top:12px;padding-top:7px;
    border-top:1px solid rgba(140,120,90,.22);font:8.5px/1.6 ui-monospace,monospace;letter-spacing:.2em;
    text-transform:uppercase;color:#a8977c}
  blockquote{margin:26px 0 0;padding:16px 20px;border-left:2px solid var(--brass);
             background:#faf5e9;color:#4a4237;font-size:13.5px}
  footer{margin-top:34px;color:var(--mute);font-size:11.5px;line-height:2}
  .stamp{display:inline-block;border:1px solid #b98a4a;color:#8f5f22;border-radius:3px;
         padding:3px 9px;font:11px/1.6 ui-monospace,monospace;letter-spacing:.2em}
  @media print{body{padding:0;background:#fff}.sheet{border:none;box-shadow:none}}
</style></head>
<body><div class="sheet">
  <div class="kicker">Find-Book Dossier · 寻书档案</div>
  <h1>${esc(book.title)}</h1>
  <div class="by">${esc(book.authors.join(' · ') || '佚名')}${
    book.subtitle ? ` — ${esc(book.subtitle)}` : ''
  }</div>
  <div class="rule"></div>

  <table>
    <tr><th>作者</th><td>${esc(book.authors.join('、') || '—')}</td></tr>
    <tr><th>出版社</th><td>${esc(book.publisher || '—')}</td></tr>
    <tr><th>出版年</th><td>${esc(book.year || '—')}</td></tr>
    <tr><th>ISBN</th><td>${esc(book.isbn || '—')}</td></tr>
    ${book.pages ? `<tr><th>页数</th><td>${book.pages}</td></tr>` : ''}
    ${book.language ? `<tr><th>语言</th><td>${esc(book.language)}</td></tr>` : ''}
    ${book.categories?.length ? `<tr><th>分类</th><td>${esc(book.categories.join(' / '))}</td></tr>` : ''}
  </table>

  ${book.summary ? `<h2>这本书大概是这样</h2><p style="font-size:13.5px;color:#4a4237">${esc(book.summary)}</p>` : ''}

  ${
    book.firstLine
      ? `<h2>开头一句</h2><blockquote style="margin:0;border-left:2px solid #d8c39a;padding:6px 16px;color:#4a4237;font-size:13.5px">${esc(book.firstLine)}</blockquote>`
      : ''
  }

  ${
    book.tocScan
      ? `<h2>原书目录页</h2>
  <a class="scan" href="${esc(book.tocScan.readerUrl)}" target="_blank" rel="noreferrer">
    <img src="${esc(book.tocScan.imageUrl)}" alt="原书目录页扫描件" />
  </a>
  <p class="scan-note">扫描件第 ${book.tocScan.page} 页 · 来自 Internet Archive</p>`
      : ''
  }

  ${
    tocLines.length
      ? `<h2>目录预览</h2>
  <div class="toc-page">
    <div class="toc-run"><span>${esc(book.publisher || '馆藏记录')}${book.year ? ` · ${esc(book.year)}` : ''}</span><span>${esc(book.authors?.[0] || '')}</span></div>
    <div class="toc-head">目　录<i></i></div>
    ${tocRows}
    <div class="toc-note"><span>版式示意 · 非扫描件</span><span>${tocLines.length} 条</span></div>
  </div>`
      : ''
  }

  <h2>合法获取渠道</h2>
  <ul>${channelItems}</ul>

  <blockquote>
    ${esc(animal.name)} 跑了 ${animal.rangeKm} 公里，把这摞信息叼回来了。<br>
    ${esc(HUNTER.motto)}<br><br>
    这份档案不包含任何书籍文件，只包含书目信息与可以自行前往的渠道。
    如果它不是你想要的，可以在记录页申请售后；如果猎物落空，赏金原路退回。
  </blockquote>

  <footer>
    <div class="stamp">RECORD ${esc(order.orderNo)}</div><br>
    交付物：书目信息与合法获取渠道 · 打赏金额 ${yuanLabel(order.amount)} · 生成于 ${esc(now)}<br>
    下载链接有效期 ${DOWNLOAD_HOURS} 小时，文件在服务器保留 ${RETENTION_DAYS} 天后自动清理。<br>
    售后入口：${esc(absoluteUrl(`/orders/${order.orderNo}`))}
  </footer>
</div></body></html>`;
}

/** 如果运营方自己拿到了分发权，把文件放进 .data/own/ 就能走同一条交付管道 */
async function findOwnFile(order: Order): Promise<string | null> {
  if ((process.env.DISTRIBUTION_MODE || '').toLowerCase() !== 'own-files') return null;
  const dir = ownFilesDir();
  const candidates = [
    order.book.isbn?.replace(/[^0-9Xx]/g, ''),
    order.orderNo,
    order.book.key.replace(/[^\w-]/g, '_'),
  ].filter(Boolean) as string[];
  try {
    const entries = await fs.readdir(dir);
    for (const candidate of candidates) {
      const hit = entries.find(
        (name) =>
          name.startsWith(candidate) && /\.(pdf|epub|mobi|azw3|txt|md|zip)$/i.test(name),
      );
      if (hit) return path.join(dir, hit);
    }
  } catch {
    return null;
  }
  return null;
}

export interface DeliverableInfo {
  fileName: string;
  bytes: number;
  kind: 'public-domain' | 'dossier' | 'own-file';
  mime: string;
  label: string;
  source?: { iaId: string; name: string };
}

/** Vercel 之类没有持久磁盘的环境：不落盘，下载时按来源现取 */
function isDiskless(): boolean {
  return Boolean(process.env.VERCEL) || process.env.DISK_DELIVERY === 'off';
}

/**
 * 叼回来的猎物，优先级：
 *   1. 运营方自有/已获授权的文件（DISTRIBUTION_MODE=own-files）
 *   2. 公有领域全本（Internet Archive 明确 NOT_IN_COPYRIGHT 的条目）——真文件
 *   3. 《寻书档案》：书目信息 + 合法获取渠道
 * 第二档是唯一「真的给文件、且合法」的路径；其余书籍一律走档案，不碰盗版源。
 */
export async function produceDeliverable(order: Order): Promise<DeliverableInfo> {
  const diskless = isDiskless();
  if (!diskless) {
    await fs.mkdir(filesDir(), { recursive: true });

    const own = await findOwnFile(order);
    if (own) {
      const buffer = await fs.readFile(own);
      const ext = path.extname(own);
      const fileName = `${order.orderNo}-${randomBytes(3).toString('hex')}${ext}`;
      await fs.writeFile(path.join(filesDir(), fileName), buffer);
      return {
        fileName,
        bytes: buffer.byteLength,
        kind: 'own-file',
        mime: ext === '.epub' ? 'application/epub+zip' : ext === '.pdf' ? 'application/pdf' : 'application/octet-stream',
        label: '全本文件',
      };
    }
  }

  if ((process.env.DISTRIBUTION_MODE || '').toLowerCase() !== 'dossier-only') {
    for (const iaId of order.book.iaIds || []) {
      const file = await fetchPublicDomainFile(iaId);
      if (!file) continue;
      const ext = path.extname(file.fileName) || '.txt';
      const fileName = `${order.orderNo}-${randomBytes(3).toString('hex')}${ext}`;
      if (!diskless) {
        await fs.writeFile(path.join(filesDir(), fileName), file.buffer);
      }
      return {
        fileName,
        bytes: file.buffer.byteLength,
        kind: 'public-domain',
        mime: file.mime,
        label: file.label,
        source: { iaId, name: file.fileName },
      };
    }
  }

  const html = buildDossierHtml(order);
  const fileName = `${order.orderNo}-dossier.html`;
  if (!diskless) {
    await fs.writeFile(path.join(filesDir(), fileName), html, 'utf8');
  }
  return {
    fileName,
    bytes: Buffer.byteLength(html, 'utf8'),
    kind: 'dossier',
    mime: 'text/html; charset=utf-8',
    label: '寻书档案 · 书目信息与合法渠道',
  };
}

export async function readDeliverable(
  fileName: string,
  fallback?: { order: Order },
): Promise<Buffer | null> {
  const safe = path.basename(fileName);
  try {
    return await fs.readFile(path.join(filesDir(), safe));
  } catch {
    /* 盘上没有：下面按来源现取 */
  }

  if (!fallback) return null;
  const { order } = fallback;
  const hunt = order.hunt;

  if (hunt?.source?.iaId) {
    const file = await fetchPublicDomainFile(hunt.source.iaId);
    return file ? file.buffer : null;
  }

  if (hunt?.fileKind === 'dossier') {
    return Buffer.from(buildDossierHtml(order), 'utf8');
  }

  return null;
}

/** 文件保留 7 天后删除（在交付与下载时顺带清理，不需要定时任务） */
export async function sweepOldFiles(): Promise<void> {
  const dir = filesDir();
  const cutoff = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000;
  try {
    const entries = await fs.readdir(dir);
    await Promise.all(
      entries.map(async (name) => {
        const full = path.join(dir, name);
        try {
          const stat = await fs.stat(full);
          if (stat.mtimeMs < cutoff) await fs.unlink(full);
        } catch {
          /* 忽略单个文件异常 */
        }
      }),
    );
  } catch {
    /* 目录不存在就什么都不用做 */
  }
}

export function downloadExpiry(): { issuedAt: Date; expiresAt: Date } {
  const issuedAt = new Date();
  const expiresAt = new Date(issuedAt.getTime() + DOWNLOAD_HOURS * 60 * 60 * 1000);
  return { issuedAt, expiresAt };
}

export const DELIVERY = { retentionDays: RETENTION_DAYS, downloadHours: DOWNLOAD_HOURS };
