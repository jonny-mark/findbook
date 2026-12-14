#!/usr/bin/env node
/**
 * 上线前自检：把「一定有坑」的配置先挑出来。
 *   npm run preflight
 * 读取 process.env（Vercel / 容器里直接跑）；本地会顺带读 .env.local。
 */
import { readFileSync, existsSync } from 'node:fs';

if (existsSync('.env.local') && !process.env.VERCEL) {
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

const env = (key) => (process.env[key] || '').trim();
const onVercel = Boolean(process.env.VERCEL);
const problems = [];
const notes = [];

function need(ok, message) {
  if (!ok) problems.push(message);
}

// 存储
const store = env('ORDER_STORE') || 'file';
if (onVercel) {
  need(store === 'upstash', 'Vercel 上 ORDER_STORE 必须是 upstash（没有持久磁盘）');
  need(Boolean(env('UPSTASH_REDIS_REST_URL') && env('UPSTASH_REDIS_REST_TOKEN')), '缺 UPSTASH_REDIS_REST_URL / TOKEN');
} else if (store === 'upstash') {
  need(Boolean(env('UPSTASH_REDIS_REST_URL') && env('UPSTASH_REDIS_REST_TOKEN')), 'ORDER_STORE=upstash 但缺 Upstash 凭据');
} else if (store === 'cloudbase') {
  need(Boolean(env('CLOUDBASE_ENV_ID') && env('CLOUDBASE_SECRET_ID') && env('CLOUDBASE_SECRET_KEY')), 'ORDER_STORE=cloudbase 但缺 CloudBase 凭据');
}

// 后台
need(env('ADMIN_PASSWORD') !== '' , 'ADMIN_PASSWORD 没设置（会用默认密码，必须改）');
need(env('ADMIN_PASSWORD') !== 'tyuinsadbhsf&nj', 'ADMIN_PASSWORD 还是默认值');
need((env('APP_SECRET') || '').length >= 16, 'APP_SECRET 太短（建议 32 位以上随机串）');
need((env('DOWNLOAD_SECRET') || '').length >= 16, 'DOWNLOAD_SECRET 太短');

// 对外地址
const base = env('PUBLIC_BASE_URL');
need(/^https:\/\//.test(base), 'PUBLIC_BASE_URL 必须是 https 的正式域名（支付回调靠它）');
if (!onVercel) need(Boolean(base), 'PUBLIC_BASE_URL 没设置');

// 支付
const alipay = Boolean(env('ALIPAY_APP_ID') && env('ALIPAY_PRIVATE_KEY') && env('ALIPAY_PUBLIC_KEY'));
const wechat = Boolean(
  env('WECHAT_MCH_ID') && env('WECHAT_APP_ID') && env('WECHAT_MCH_SERIAL_NO') &&
  env('WECHAT_MCH_PRIVATE_KEY') && env('WECHAT_API_V3_KEY'),
);
const demo = env('PAYMENT_DEMO');
if (!alipay && !wechat) {
  if (demo === 'true') notes.push('没有真实支付渠道，PAYMENT_DEMO=true：用户会走演示沙箱');
  else notes.push('没有真实支付渠道，且没开演示：生产环境支付页会提示「未配置可用通道」');
} else {
  notes.push(`支付通道：${alipay ? '支付宝' : ''}${alipay && wechat ? ' + ' : ''}${wechat ? '微信' : ''}`);
}

// 演示参数
const scale = Number(env('HUNT_TIME_SCALE') || 1);
if (scale !== 1) problems.push(`HUNT_TIME_SCALE=${scale}：上线请改回 1，否则搜索耗时是假的`);
const rate = Number(env('HUNT_SUCCESS_RATE') || 0.88);
if (rate > 0.95) notes.push(`HUNT_SUCCESS_RATE=${rate}：几乎不会空手而归，退款路径永远不会被触发`);

// 依赖
need(Boolean(env('NEXT_PUBLIC_TWIKOO_ENV_ID') || env('NEXT_PUBLIC_TWIKOO_ENDPOINT')), 'Twikoo 没配置：留言区会显示「装订中」');

if (onVercel) notes.push('Vercel 无盘：交付物按来源现取（公版回 Internet Archive，档案现生成），不会落盘');
if (store === 'cloudbase') notes.push('用 CloudBase 存储记得 npm i @cloudbase/node-sdk');

console.log(`\n环境自检（${onVercel ? 'Vercel' : '本地/容器'}）\n`);
if (notes.length) {
  console.log('提示：');
  for (const note of notes) console.log('  · ' + note);
}
if (problems.length) {
  console.log('\n必须先处理：');
  for (const p of problems) console.log('  ✗ ' + p);
  process.exit(1);
}
console.log('\n✓ 配置检查通过\n');
