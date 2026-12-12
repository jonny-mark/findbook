import type { Order } from '../types';
import type { OrderStore } from './types';

/**
 * 纯内存存储：只用于演示 / 临时环境，进程重启即丢单。
 * 线上请用 upstash 或 cloudbase。
 */
export class MemoryStore implements OrderStore {
  readonly kind = 'memory';
  private static data = new Map<string, Order>();

  async get(orderNo: string): Promise<Order | null> {
    const found = MemoryStore.data.get(orderNo);
    return found ? (JSON.parse(JSON.stringify(found)) as Order) : null;
  }

  async put(order: Order): Promise<void> {
    MemoryStore.data.set(order.orderNo, JSON.parse(JSON.stringify(order)) as Order);
  }

  async list(): Promise<Order[]> {
    return Array.from(MemoryStore.data.values())
      .map((o) => JSON.parse(JSON.stringify(o)) as Order)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }

  async update(orderNo: string, mutate: (order: Order) => void): Promise<Order | null> {
    const current = MemoryStore.data.get(orderNo);
    if (!current) return null;
    const draft = JSON.parse(JSON.stringify(current)) as Order;
    mutate(draft);
    draft.updatedAt = new Date().toISOString();
    MemoryStore.data.set(orderNo, draft);
    return draft;
  }
}
