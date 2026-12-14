import { CloudBaseStore } from './cloudbase';
import { FileStore } from './file';
import { MemoryStore } from './memory';
import { UpstashStore } from './upstash';
import type { OrderStore } from './types';

let cached: OrderStore | null = null;

/**
 * 存储选择：ORDER_STORE = file | upstash | cloudbase | memory
 * 未设置时：本地开发用 file；Vercel 上如果没配 Upstash 会自动退到 /tmp 并告警。
 */
export function getStore(): OrderStore {
  if (cached) return cached;

  const kind = (process.env.ORDER_STORE || '').trim().toLowerCase();

  if (kind === 'memory') {
    cached = new MemoryStore();
  } else if (kind === 'upstash') {
    cached = new UpstashStore(
      process.env.UPSTASH_REDIS_REST_URL,
      process.env.UPSTASH_REDIS_REST_TOKEN,
    );
  } else if (kind === 'cloudbase') {
    cached = new CloudBaseStore(
      process.env.CLOUDBASE_ENV_ID,
      process.env.CLOUDBASE_SECRET_ID,
      process.env.CLOUDBASE_SECRET_KEY,
    );
  } else if (kind === 'file' || !kind) {
    if (!kind && process.env.VERCEL) {
      console.warn(
        '[store] 检测到 Vercel 环境但没有设置 ORDER_STORE，搜索记录将写入临时目录并在实例回收后丢失。' +
          '请配置 Upstash（ORDER_STORE=upstash）或 CloudBase（ORDER_STORE=cloudbase）。',
      );
      cached = new FileStore('/tmp/lamp-and-shelf');
    } else {
      cached = new FileStore();
    }
  } else {
    throw new Error(`未知的 ORDER_STORE="${kind}"，可选：file | upstash | cloudbase | memory`);
  }

  return cached;
}
