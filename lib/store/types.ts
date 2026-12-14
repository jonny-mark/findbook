import type { Order } from '../types';

export interface OrderStore {
  readonly kind: string;
  get(orderNo: string): Promise<Order | null>;
  put(order: Order): Promise<void>;
  list(): Promise<Order[]>;
  /**
   * 读取 → 修改 → 写回。file 实现用进程内互斥锁串行化；
   * upstash / cloudbase 实现为「尽力而为」的原子读改（单笔搜索记录只由本人或 webhook 改写，
   * 冲突概率极低；如需强一致可换 Postgres 适配器）。
   */
  update(orderNo: string, mutate: (order: Order) => void): Promise<Order | null>;
}

export class StoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StoreError';
  }
}
