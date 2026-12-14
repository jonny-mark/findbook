import type { Order } from '../types';
import { StoreError, type OrderStore } from './types';

/**
 * Upstash Redis（REST）适配器：零依赖，Vercel / 边缘运行时均可用。
 * 需要的环境变量：
 *   UPSTASH_REDIS_REST_URL
 *   UPSTASH_REDIS_REST_TOKEN
 * 免费额度足够一天几百个搜索记录。
 */
export class UpstashStore implements OrderStore {
  readonly kind = 'upstash';
  private readonly url: string;
  private readonly token: string;

  constructor(url: string | undefined, token: string | undefined) {
    if (!url || !token) {
      throw new StoreError(
        'ORDER_STORE=upstash 需要 UPSTASH_REDIS_REST_URL 与 UPSTASH_REDIS_REST_TOKEN',
      );
    }
    this.url = url.replace(/\/$/, '');
    this.token = token;
  }

  private async cmd<T = unknown>(command: (string | number)[]): Promise<T> {
    const res = await fetch(this.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(command),
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new StoreError(`Upstash ${command[0]} 失败：${res.status} ${await res.text()}`);
    }
    const json = (await res.json()) as { result?: T; error?: string };
    if (json.error) throw new StoreError(`Upstash 错误：${json.error}`);
    return json.result as T;
  }

  private async pipeline(commands: (string | number)[][]): Promise<unknown[]> {
    const res = await fetch(`${this.url}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(commands),
      cache: 'no-store',
    });
    if (!res.ok) throw new StoreError(`Upstash pipeline 失败：${res.status}`);
    const json = (await res.json()) as { result?: unknown[]; error?: string }[];
    if (!Array.isArray(json)) throw new StoreError('Upstash pipeline 返回异常');
    return json.map((item) => item?.result);
  }

  async get(orderNo: string): Promise<Order | null> {
    const raw = await this.cmd<string | null>(['GET', `order:${orderNo}`]);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as Order;
    } catch {
      return null;
    }
  }

  async put(order: Order): Promise<void> {
    await this.pipeline([
      ['SET', `order:${order.orderNo}`, JSON.stringify(order)],
      ['SADD', 'orders:index', order.orderNo],
    ]);
  }

  async list(): Promise<Order[]> {
    const members = (await this.cmd<string[]>(['SMEMBERS', 'orders:index'])) || [];
    if (!members.length) return [];
    const values = (await this.pipeline(
      members.map((no) => ['GET', `order:${no}`]),
    )) as (string | null)[];
    return values
      .filter((v): v is string => typeof v === 'string')
      .map((v) => JSON.parse(v) as Order)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }

  async update(orderNo: string, mutate: (order: Order) => void): Promise<Order | null> {
    const current = await this.get(orderNo);
    if (!current) return null;
    const draft: Order = JSON.parse(JSON.stringify(current));
    mutate(draft);
    draft.updatedAt = new Date().toISOString();
    await this.cmd(['SET', `order:${orderNo}`, JSON.stringify(draft)]);
    return draft;
  }
}
