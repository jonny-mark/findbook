import { promises as fs } from 'node:fs';
import path from 'node:path';

/**
 * 通用小文档存储（支付配置、售后会话索引等）。
 * 与搜索记录存储同源：ORDER_STORE = file | upstash | cloudbase | memory
 */
export interface DocStore {
  readonly kind: string;
  get<T>(ns: string, id: string): Promise<T | null>;
  put<T>(ns: string, id: string, doc: T): Promise<void>;
  list<T>(ns: string): Promise<T[]>;
}

function dataDir(): string {
  const base = process.env.ORDER_DATA_DIR || '.data';
  return path.isAbsolute(base) ? base : path.join(process.cwd(), base);
}

class FileDocStore implements DocStore {
  readonly kind = 'file';
  private queue: Promise<unknown> = Promise.resolve();

  private file(ns: string): string {
    return path.join(dataDir(), 'docs', `${ns}.json`);
  }

  private async read(ns: string): Promise<Record<string, unknown>> {
    try {
      const raw = await fs.readFile(this.file(ns), 'utf8');
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return {};
    }
  }

  private async write(ns: string, data: Record<string, unknown>): Promise<void> {
    const file = this.file(ns);
    await fs.mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
    await fs.rename(tmp, file);
  }

  private enqueue<T>(job: () => Promise<T>): Promise<T> {
    const next = this.queue.then(job, job);
    this.queue = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  async get<T>(ns: string, id: string): Promise<T | null> {
    const all = await this.read(ns);
    return (all[id] as T) ?? null;
  }

  async put<T>(ns: string, id: string, doc: T): Promise<void> {
    await this.enqueue(async () => {
      const all = await this.read(ns);
      all[id] = doc;
      await this.write(ns, all);
    });
  }

  async list<T>(ns: string): Promise<T[]> {
    const all = await this.read(ns);
    return Object.values(all) as T[];
  }
}

class MemoryDocStore implements DocStore {
  readonly kind = 'memory';
  private static map = new Map<string, unknown>();
  async get<T>(ns: string, id: string): Promise<T | null> {
    return (MemoryDocStore.map.get(`${ns}:${id}`) as T) ?? null;
  }
  async put<T>(ns: string, id: string, doc: T): Promise<void> {
    MemoryDocStore.map.set(`${ns}:${id}`, doc);
  }
  async list<T>(ns: string): Promise<T[]> {
    const out: T[] = [];
    for (const [key, value] of MemoryDocStore.map) {
      if (key.startsWith(`${ns}:`)) out.push(value as T);
    }
    return out;
  }
}

class UpstashDocStore implements DocStore {
  readonly kind = 'upstash';
  constructor(
    private readonly url: string,
    private readonly token: string,
  ) {}

  private async cmd(command: (string | number)[]): Promise<unknown> {
    const res = await fetch(this.url.replace(/\/$/, ''), {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Upstash ${command[0]} 失败：${res.status}`);
    const json = (await res.json()) as { result?: unknown };
    return json.result ?? null;
  }

  async get<T>(ns: string, id: string): Promise<T | null> {
    const raw = (await this.cmd(['GET', `doc:${ns}:${id}`])) as string | null;
    return raw ? (JSON.parse(raw) as T) : null;
  }

  async put<T>(ns: string, id: string, doc: T): Promise<void> {
    await this.cmd(['SET', `doc:${ns}:${id}`, JSON.stringify(doc)]);
    await this.cmd(['SADD', `docidx:${ns}`, id]);
  }

  async list<T>(ns: string): Promise<T[]> {
    const ids = ((await this.cmd(['SMEMBERS', `docidx:${ns}`])) as string[]) || [];
    const out: T[] = [];
    for (const id of ids) {
      const value = await this.get<T>(ns, id);
      if (value) out.push(value);
    }
    return out;
  }
}

const dynamicImport = (specifier: string): Promise<unknown> =>
  // eslint-disable-next-line no-new-func
  new Function('m', 'return import(m)')(specifier) as Promise<unknown>;

class CloudBaseDocStore implements DocStore {
  readonly kind = 'cloudbase';
  private db: Promise<unknown> | null = null;

  private async database(): Promise<{
    collection: (name: string) => {
      doc: (id: string) => { get(): Promise<{ data: Record<string, unknown>[] }>; set(v: unknown): Promise<unknown> };
      get(): Promise<{ data: Record<string, unknown>[] }>;
    };
  }> {
    if (!this.db) {
      this.db = (async () => {
        const sdk = (await dynamicImport('@cloudbase/node-sdk')) as {
          init?: (o: unknown) => { database(): unknown };
          default?: { init?: (o: unknown) => { database(): unknown } };
        };
        const init = sdk.init || sdk.default?.init;
        if (!init) throw new Error('@cloudbase/node-sdk 缺少 init()');
        const app = init({
          env: process.env.CLOUDBASE_ENV_ID,
          secretId: process.env.CLOUDBASE_SECRET_ID,
          secretKey: process.env.CLOUDBASE_SECRET_KEY,
        });
        return app.database();
      })();
    }
    return this.db as never;
  }

  async get<T>(ns: string, id: string): Promise<T | null> {
    const db = await this.database();
    const res = await db.collection('docs').doc(`${ns}:${id}`).get();
    const doc = res.data?.[0] as { value?: T } | undefined;
    return doc?.value ?? null;
  }

  async put<T>(ns: string, id: string, value: T): Promise<void> {
    const db = await this.database();
    await db.collection('docs').doc(`${ns}:${id}`).set({ ns, id, value });
  }

  async list<T>(ns: string): Promise<T[]> {
    const db = await this.database();
    const res = await db.collection('docs').get();
    return (res.data || [])
      .filter((doc) => (doc as { ns?: string }).ns === ns)
      .map((doc) => (doc as { value: T }).value);
  }
}

let cached: DocStore | null = null;

export function getDocStore(): DocStore {
  if (cached) return cached;
  const kind = (process.env.ORDER_STORE || '').trim().toLowerCase();

  if (kind === 'upstash') {
    const url = process.env.UPSTASH_REDIS_REST_URL || '';
    const token = process.env.UPSTASH_REDIS_REST_TOKEN || '';
    if (!url || !token) throw new Error('ORDER_STORE=upstash 需要 UPSTASH_REDIS_REST_URL/TOKEN');
    cached = new UpstashDocStore(url, token);
  } else if (kind === 'cloudbase') {
    cached = new CloudBaseDocStore();
  } else if (kind === 'memory') {
    cached = new MemoryDocStore();
  } else {
    cached = new FileDocStore();
  }
  return cached;
}
