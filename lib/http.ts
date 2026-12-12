import { NextResponse } from 'next/server';

export function json(data: unknown, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function fail(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export async function readBody<T = Record<string, unknown>>(req: Request): Promise<T> {
  const contentType = req.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      return (await req.json()) as T;
    } catch {
      throw new Error('请求体不是合法的 JSON');
    }
  }
  const form = await req.formData().catch(() => null);
  if (form) {
    const data: Record<string, unknown> = {};
    form.forEach((value, key) => {
      data[key] = value;
    });
    return data as T;
  }
  return {} as T;
}

/** 支付宝要求异步通知返回纯文本 success */
export function text(body: string, status = 200) {
  return new Response(body, {
    status,
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
