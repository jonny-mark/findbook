import { readDeliverable, verifyDownloadToken } from '@/lib/delivery';
import { findOrder } from '@/lib/orders';
import { normalizeOrderNo } from '@/lib/util';
import { text } from '@/lib/http';

export const dynamic = 'force-dynamic';
// Vercel 函数超时：搜索/下载要联网，默认 10s 往往不够
export const maxDuration = 60;

/**
 * 猎物下载：签名令牌 + 24 小时有效期。
 * 令牌里带搜索编号和到期时间，服务端再核一遍搜索状态，链接无法被猜到或续命。
 */
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token: rawToken } = await params;
  const token = decodeURIComponent(rawToken);
  const parsed = verifyDownloadToken(token);
  if (!parsed) return text('这个下载链接无效。', 403);

  if (Date.now() > parsed.expiresAt) {
    return text(
      '这个下载链接已经失效了（有效期 24 小时）。回到记录页可以看到链接的到期时间，也可以申请售后。',
      410,
    );
  }

  const order = await findOrder(normalizeOrderNo(parsed.orderNo));
  if (!order || order.status !== 'delivered' || !order.hunt?.fileName) {
    return text('这条搜索记录没有可下载的交付物。', 404);
  }
  if (order.hunt.download?.token !== token) {
    return text('下载令牌与搜索记录不一致。', 403);
  }

  const file = await readDeliverable(order.hunt.fileName, { order });
  if (!file) {
    return text('文件已经在服务器上保留到期并清理了（保留 7 天）。可以联系猎户重新交付。', 410);
  }

  const ext = order.hunt.fileName.split('.').pop() || 'bin';
  const baseTitle = order.book.title.replace(/[\\/:*?"<>|]/g, '_');
  const downloadName =
    order.hunt.fileKind === 'public-domain'
      ? `${baseTitle}.${ext}`
      : `寻书档案-${baseTitle}.${ext}`;
  const safeName = encodeURIComponent(downloadName);
  const mime = order.hunt.fileMime || (ext === 'html' ? 'text/html; charset=utf-8' : 'application/octet-stream');

  return new Response(new Uint8Array(file), {
    status: 200,
    headers: {
      'content-type': mime,
      'content-disposition': `attachment; filename*=UTF-8''${safeName}`,
      'cache-control': 'no-store',
      'content-length': String(file.byteLength),
    },
  });
}
