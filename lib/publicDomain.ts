/**
 * 公有领域全文：真的把文件叼回来。
 *
 * 只从 Internet Archive 取「版权状态明确为公版、且未受限」的条目，
 * 因此这是可以合法交付给用户的文件，不是盗版资源。
 * 找不到公版全文的书，就退回《寻书档案》（书目信息 + 合法渠道）。
 */

const META_TIMEOUT = 8000;
const FILE_TIMEOUT = 45000;
const MAX_BYTES = 26 * 1024 * 1024;

const PD_STATUS = /NOT_IN_COPYRIGHT|PUBLIC[_ ]?DOMAIN|^PD$/i;

export interface PublicDomainFile {
  buffer: Buffer;
  fileName: string;
  mime: string;
  label: string;
}

interface IaFile {
  name?: string;
  format?: string;
  size?: string;
  private?: string;
}

interface IaMetadata {
  metadata?: {
    'access-restricted-item'?: string | boolean;
    'possible-copyright-status'?: string;
    collections?: string[];
    title?: string;
  };
  files?: IaFile[];
}

function pickFile(files: IaFile[] | undefined): IaFile | null {
  if (!Array.isArray(files)) return null;
  const usable = files.filter((file) => {
    if (!file.name) return false;
    if (file.private === 'true') return false;
    const size = Number(file.size || 0);
    return !size || size <= MAX_BYTES;
  });

  const byFormat = (patterns: RegExp[]): IaFile | undefined =>
    usable.find((file) => patterns.some((pattern) => pattern.test(`${file.format} ${file.name}`)));

  return (
    byFormat([/\bEPUB\b/i, /\.epub$/i]) ||
    byFormat([/\bDjVuTXT\b/i, /_djvu\.txt$/i, /\bPlain Text\b/i, /\bFull Text\b/i]) ||
    null
  );
}

export async function fetchPublicDomainFile(iaId?: string): Promise<PublicDomainFile | null> {
  if (!iaId || !/^[\w.-]+$/.test(iaId)) return null;

  let meta: IaMetadata;
  try {
    const res = await fetch(`https://archive.org/metadata/${encodeURIComponent(iaId)}`, {
      signal: AbortSignal.timeout(META_TIMEOUT),
      headers: { accept: 'application/json', 'user-agent': 'lamp-and-shelf/1.0' },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    meta = (await res.json()) as IaMetadata;
  } catch {
    return null;
  }

  const info = meta.metadata || {};
  // 只碰明确公版、且没有受限的条目
  if (info['access-restricted-item']) return null;
  if (!PD_STATUS.test(info['possible-copyright-status'] || '')) return null;

  const file = pickFile(meta.files);
  if (!file?.name) return null;

  try {
    const res = await fetch(
      `https://archive.org/download/${encodeURIComponent(iaId)}/${encodeURIComponent(file.name)}`,
      {
        signal: AbortSignal.timeout(FILE_TIMEOUT),
        headers: { 'user-agent': 'lamp-and-shelf/1.0' },
        cache: 'no-store',
      },
    );
    if (!res.ok) return null;
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.byteLength === 0 || buffer.byteLength > MAX_BYTES) return null;

    const isEpub = /\.epub$/i.test(file.name);
    return {
      buffer,
      fileName: file.name,
      mime: isEpub ? 'application/epub+zip' : 'text/plain; charset=utf-8',
      label: isEpub ? '公有领域全本 · EPUB' : '公有领域全本 · 纯文本',
    };
  } catch {
    return null;
  }
}
