import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { Order } from '../types';
import type { OrderStore } from './types';

/**
 * 本地文件存储：开发与自托管 Node 环境使用。
 * 数据落在 .data/orders.json，写入用「临时文件 + rename」保证不写坏半个 JSON。
 */
export class FileStore implements OrderStore {
  readonly kind = 'file';
  private readonly file: string;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(dir?: string) {
    const base = dir || process.env.ORDER_DATA_DIR || '.data';
    this.file = path.isAbsolute(base)
      ? path.join(base, 'orders.json')
      : path.join(process.cwd(), base, 'orders.json');
  }

  private async readAll(): Promise<Record<string, Order>> {
    try {
      const raw = await fs.readFile(this.file, 'utf8');
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, Order>) : {};
    } catch (err: unknown) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') return {};
      throw err;
    }
  }

  private async writeAll(data: Record<string, Order>): Promise<void> {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
    await fs.rename(tmp, this.file);
  }

  /** 串行化所有读改写，避免并发丢单 */
  private enqueue<T>(job: () => Promise<T>): Promise<T> {
    const next = this.queue.then(job, job);
    this.queue = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  async get(orderNo: string): Promise<Order | null> {
    const all = await this.readAll();
    return all[orderNo] || null;
  }

  async put(order: Order): Promise<void> {
    await this.enqueue(async () => {
      const all = await this.readAll();
      all[order.orderNo] = order;
      await this.writeAll(all);
    });
  }

  async list(): Promise<Order[]> {
    const all = await this.readAll();
    return Object.values(all).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }

  async update(orderNo: string, mutate: (order: Order) => void): Promise<Order | null> {
    return this.enqueue(async () => {
      const all = await this.readAll();
      const current = all[orderNo];
      if (!current) return null;
      const draft: Order = JSON.parse(JSON.stringify(current));
      mutate(draft);
      draft.updatedAt = new Date().toISOString();
      all[orderNo] = draft;
      await this.writeAll(all);
      return draft;
    });
  }
}
