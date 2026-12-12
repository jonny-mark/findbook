import type { Order } from '../types';
import { StoreError, type OrderStore } from './types';

/**
 * 腾讯云开发（CloudBase）适配器。
 *
 * 需要的环境变量：
 *   CLOUDBASE_ENV_ID
 *   CLOUDBASE_SECRET_ID
 *   CLOUDBASE_SECRET_KEY
 * 并在 CloudBase 控制台建一个名为 orders 的集合（权限：仅管理端可读写）。
 *
 * @cloudbase/node-sdk 是可选依赖，用动态 import 包一层，
 * 没装它时不会拖垮 next build，只在真正用到时给出可读的报错。
 */
const dynamicImport = (specifier: string): Promise<unknown> =>
  // eslint-disable-next-line no-new-func
  new Function('m', 'return import(m)')(specifier) as Promise<unknown>;

interface CloudBaseDoc {
  _id?: string;
  [key: string]: unknown;
}
interface CloudBaseQuery {
  where(query: Record<string, unknown>): CloudBaseQuery;
  orderBy(field: string, dir: 'asc' | 'desc'): CloudBaseQuery;
  limit(n: number): CloudBaseQuery;
  get(): Promise<{ data: CloudBaseDoc[] }>;
}
interface CloudBaseCollection {
  doc(id: string): {
    get(): Promise<{ data: CloudBaseDoc[] }>;
    set(payload: Record<string, unknown>): Promise<unknown>;
  };
  where(query: Record<string, unknown>): CloudBaseQuery;
  orderBy(field: string, dir: 'asc' | 'desc'): CloudBaseQuery;
  limit(n: number): CloudBaseQuery;
  get(): Promise<{ data: CloudBaseDoc[] }>;
}
interface CloudBaseDb {
  collection(name: string): CloudBaseCollection;
}

export class CloudBaseStore implements OrderStore {
  readonly kind = 'cloudbase';
  private dbPromise: Promise<CloudBaseDb> | null = null;

  constructor(
    private readonly envId?: string,
    private readonly secretId?: string,
    private readonly secretKey?: string,
  ) {
    if (!envId || !secretId || !secretKey) {
      throw new StoreError(
        'ORDER_STORE=cloudbase 需要 CLOUDBASE_ENV_ID / CLOUDBASE_SECRET_ID / CLOUDBASE_SECRET_KEY',
      );
    }
  }

  private async db(): Promise<CloudBaseDb> {
    if (!this.dbPromise) {
      this.dbPromise = (async () => {
        let sdk: { init?: (o: unknown) => { database(): CloudBaseDb }; default?: { init?: (o: unknown) => { database(): CloudBaseDb } } };
        try {
          sdk = (await dynamicImport('@cloudbase/node-sdk')) as typeof sdk;
        } catch {
          throw new StoreError(
            '使用 CloudBase 存储需要先安装 @cloudbase/node-sdk：npm i @cloudbase/node-sdk',
          );
        }
        const init = sdk.init || sdk.default?.init;
        if (!init) throw new StoreError('@cloudbase/node-sdk 版本异常，缺少 init()');
        const app = init({
          env: this.envId,
          secretId: this.secretId,
          secretKey: this.secretKey,
        });
        return app.database();
      })();
    }
    return this.dbPromise;
  }

  private strip(doc: CloudBaseDoc): Order {
    const { _id, ...rest } = doc;
    return rest as unknown as Order;
  }

  async get(orderNo: string): Promise<Order | null> {
    const db = await this.db();
    const res = await db.collection('orders').doc(orderNo).get();
    const doc = res.data?.[0];
    return doc ? this.strip(doc) : null;
  }

  async put(order: Order): Promise<void> {
    const db = await this.db();
    await db.collection('orders').doc(order.orderNo).set({ ...order });
  }

  async list(): Promise<Order[]> {
    const db = await this.db();
    const res = await db.collection('orders').orderBy('createdAt', 'desc').limit(200).get();
    return (res.data || []).map((doc) => this.strip(doc));
  }

  async update(orderNo: string, mutate: (order: Order) => void): Promise<Order | null> {
    const current = await this.get(orderNo);
    if (!current) return null;
    const draft: Order = JSON.parse(JSON.stringify(current));
    mutate(draft);
    draft.updatedAt = new Date().toISOString();
    await this.put(draft);
    return draft;
  }
}
