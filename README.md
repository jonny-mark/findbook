# 灯下寻书 · Lamp & Shelf

一座安静的私人书阁：你告诉我书名、书号或任何一点线索，我替你在书架之间把那本书找出来。

一个可以直接上线的「代找电子书」独立站 —— Next.js 14 + Tailwind + Twikoo，可部署到 **Vercel** 或 **腾讯云开发 CloudBase**，收款接 **支付宝电脑网站支付** 与 **微信支付 Native 扫码**（没配密钥时自动进入演示沙箱，先把流程跑通）。

![首页](docs/home.jpg)

| 委托单 | 我的委托 |
| --- | --- |
| ![委托寻书](docs/find.jpg) | ![订单详情](docs/order.jpg) |

![书架](docs/shelf.jpg)

---

## 目录

- [已经做好的东西](#已经做好的东西)
- [三分钟跑起来](#三分钟跑起来)
- [计价规则](#计价规则)
- [订单状态机](#订单状态机)
- [部署：Vercel](#部署vercel)
- [部署：腾讯云开发 CloudBase](#部署腾讯云开发-cloudbase)
- [订单存储（三选一）](#订单存储三选一)
- [Twikoo 留言](#twikoo-留言)
- [收款：支付宝](#收款支付宝)
- [收款：微信支付](#收款微信支付)
- [后台怎么用](#后台怎么用)
- [改内容：书名、文案、配色](#改内容书名文案配色)
- [目录结构](#目录结构)
- [上线前请自查](#上线前请自查)

---

## 已经做好的东西

**页面上**

| 页面 | 路由 | 说明 |
| --- | --- | --- |
| 书阁首页 | `/` | 首屏（书架、台灯、阅读者剪影）+ 三步流程 + 16 本样书封面墙 + 线索提示 + 阶梯价目 + 馆内留言（Twikoo）+ 页脚免责声明 |
| 委托寻书 | `/find` | 多本书一次委托、实时报价、联系方式、**支付前留言**、条款确认 |
| 支付 | `/pay/[订单号]` | 订单摘要 + 报价明细 + 支付宝 / 微信付款 + 状态轮询 |
| 我的委托 | `/orders`、`/orders/[订单号]` | 凭订单号查询、进度时间轴、**支付后申请退款 → 状态变「待处理」** |
| 后台 | `/admin` | 令牌进入；看委托、处理退款、标记交付、确认收款、取消订单 |
| 其他 | `404`、`robots.txt`、`sitemap.xml`、`/api/health` | — |

**功能上**

- 阶梯计价引擎（服务端为准，前端实时预览，价格下单即锁定）
- 订单号即凭证：`FB-XXXX-XXXX-XXXX`，12 位随机（约 60 bit），不用注册登录
- 退款申请 → 状态 **待处理**，后台同意 / 驳回后再变更状态，全过程有时间轴
- 支付宝 RSA2 签名 / 异步通知验签 / 主动查单核对，全部用 `node:crypto` 手写，无第三方 SDK
- 微信支付 APIv3：请求签名、回调验签、AES-256-GCM 解密、扫码二维码（服务端生成）
- 支付回调幂等：重复通知不会重复入账；金额与订单不符会被拒绝
- 联系方式在公开接口里打码返回，全量联系方式只在后台可见
- 限流：下单 8 次 / 10 分钟、查询 60 次 / 5 分钟（单实例内存版）
- 留言区没配置时优雅降级成一张说明卡，不会白屏
- 移动端适配 + `prefers-reduced-motion` 尊重

**设计上**

纸色（`#F7F2E7`）+ 墨色（`#211C17`）+ 黄铜（`#A9782F`）；标题用衬线、字段名用等宽字距拉开的「打字机标签」。图书馆元素：书脊墙、搁板、目录卡（带打孔）、馆藏编号、印章式 logo；阅读者元素：灯下看书的人、地上摊着的书、浮尘。整体克制：动画只有很慢的浮尘和滚动淡入。

---

## 三分钟跑起来

```bash
cd 找书
npm install
cp .env.example .env.local     # 本地开发可以先什么都不填
npm run dev                    # http://127.0.0.1:3100
```

不填任何环境变量时：

- 订单存在 `.data/orders.json`（本地文件）
- 支付进入**演示沙箱**：支付页会出现「模拟支付」按钮，点一下就算付好了，订单、留言、退款都真的落库
- 留言区显示「尚未接通」
- 后台需要 `ADMIN_TOKEN`，本地默认在 `.env.local` 里写了一个 `dev-token-please-change`

试一遍完整流程：`/find` 填两本书 → 生成委托单 → 模拟支付 → 订单页点「申请退款」→ 状态变「待处理」→ `/admin` 同意退款。

跑测试与构建：

```bash
npm run typecheck
npm run build
```

### 用 Docker 跑（和 CloudBase Run 用的是同一个镜像）

```bash
docker compose up -d --build     # 构建并后台启动 → http://127.0.0.1:3300
docker compose logs -f           # 看日志
docker compose ps                # 看状态（带 healthcheck）
docker compose down              # 停掉；订单数据留在 volume 里
```

- 换端口：`HOST_PORT=8080 docker compose up -d`
- 换后台令牌：`ADMIN_TOKEN=你的令牌 docker compose up -d`，或写进项目根目录的 `.env`（compose 会自动读）
- 订单落在命名 volume `lamp-and-shelf_lamp-data`，容器重建、重启都不丢
- **`NEXT_PUBLIC_*` 是构建期变量**（Twikoo 环境 ID、备案号会被打进前端产物），改了要带 `--build`；其余变量是运行期的，`docker compose up -d` 即生效
- 目录名是中文时 compose 自己推不出项目名会直接报错，所以 `docker-compose.yml` 里显式写了 `name: lamp-and-shelf`
- 不想用 compose 也行：

```bash
docker build -t lamp-and-shelf .
docker run -d -p 3300:3000 --name lamp-and-shelf \
  -e PUBLIC_BASE_URL=http://127.0.0.1:3300 \
  -e ADMIN_TOKEN=换掉我 \
  -e ORDER_STORE=file -e ORDER_DATA_DIR=/data \
  -e PAYMENT_DEMO=true \
  -v lamp-and-shelf-data:/data \
  lamp-and-shelf
```

> 这个镜像就是 CloudBase Run 用的那一个，本地验完可以直接推上去。在 Apple Silicon 上给云托管构建时记得加 `--platform linux/amd64`。

---

## 计价规则

**同一个订单内**按下单本数阶梯计价（一本一单时永远是 ¥4.99，所以多本一起委托更划算）：

| 第几本 | 单价 |
| --- | --- |
| 第 1 本 | ¥4.99 |
| 第 2 – 5 本 | ¥3.99 / 本 |
| 第 6 本起 | ¥2.99 / 本 |

- 一单最多 20 本
- 空白行不计费（没写任何线索的书不算进报价）
- 金额一律以「分」为整数存储，避免浮点误差
- 价格在下单时写进订单，之后调价不影响已下订单

想改价格或分段，只改一个地方：`lib/pricing.ts` 里的 `PRICING.tiers`。

---

## 订单状态机

```
pending_payment  待支付
      │ 支付成功（回调 / 主动查单 / 后台确认收款）
      ▼
    paid         已支付 · 正在找
      │ 后台标记交付                        │ 读者申请退款
      ▼                                    ▼
  delivered      已交付              refund_pending  待处理
                                           │ 后台同意        │ 后台驳回
                                           ▼                ▼
                                       refunded 已退款   refund_rejected 退款未通过
```

退款只改状态；**真正把钱退回去，需要你在支付宝商家平台 / 微信支付商户平台操作**（也可以在此基础上接退款 API，扩展点在 `lib/pay/`）。

---

## 部署：Vercel

1. 把这个目录推到 GitHub / GitLab。
2. Vercel → Add New Project → 选择仓库。框架会自动识别为 Next.js，构建命令 `npm run build`，不需要改。
3. 在 **Settings → Environment Variables** 里填变量（Production 和 Preview 都要填）：

```ini
PUBLIC_BASE_URL=https://你的域名            # 支付回调拼 URL 用，必须是公网可访问的 https
ORDER_STORE=upstash                        # Vercel 无持久磁盘，别用 file
UPSTASH_REDIS_REST_URL=https://xxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=xxxx
ADMIN_TOKEN=一串足够长的随机字符串
NEXT_PUBLIC_TWIKOO_ENV_ID=你的 Twikoo 环境 ID
ALIPAY_APP_ID=...
ALIPAY_PRIVATE_KEY=...
ALIPAY_PUBLIC_KEY=...
# 微信支付同理，见下文
```

4. Deploy → 绑定自定义域名 → 回到 Vercel 把 `PUBLIC_BASE_URL` 改成正式域名。
5. 打开 `https://你的域名/api/health` 看 `store` 和 `payment.mode` 是否符合预期。

> ⚠️ Vercel 上如果忘了配 `ORDER_STORE=upstash`，程序会在日志里警告并使用 `/tmp`，实例回收后订单会丢。上线前务必检查这一点。

---

## 部署：腾讯云开发 CloudBase

Next.js 有服务端（API 路由、支付回调），所以走 **CloudBase Run（云托管）** 的容器部署，而不是纯静态托管。仓库里已经带了 `Dockerfile`（多阶段 + standalone 产物 + 非 root 用户）。

**步骤概要**

1. 打开 [CloudBase 控制台](https://console.cloud.tencent.com/tcb)，新建环境，记下环境 ID。
2. 需要数据库时，在「数据库」里建集合：
   - `orders`（权限：**仅管理端可读写**）—— 给本站订单用
   - `comment`、`config`、`counter` —— 给 Twikoo 用（见下一节）
3. 「云托管 / CloudBase Run」→ 新建服务：
   - 部署方式选「代码仓库」或本地目录，Dockerfile 用仓库自带的
   - 端口：`3000`
   - 健康检查路径：`/api/health`
   - 环境变量：同上面 Vercel 那张表，但存储用 CloudBase：
     ```ini
     ORDER_STORE=cloudbase
     CLOUDBASE_ENV_ID=你的环境 ID
     CLOUDBASE_SECRET_ID=腾讯云 API 密钥 SecretId
     CLOUDBASE_SECRET_KEY=腾讯云 API 密钥 SecretKey
     ```
     并在 `package.json` 里加一个依赖：`npm i @cloudbase/node-sdk`
     （它是可选依赖，代码用动态 import 包着，不装也能构建，只会在真正用到时报错提示你装）
4. 部署完成后绑定自定义域名，并把 `PUBLIC_BASE_URL` 改成它。

本地已经用 Docker 验过同一个产物（见上面的「用 Docker 跑」一节），云托管上直接推这个镜像即可；在 Apple Silicon 上构建给云端的镜像时加 `--platform linux/amd64`。

> 想走「静态托管 + 云函数」的话也能做，但要自己把每个 API 路由改写成云函数，改造量不小；容器方案能保留全部代码，推荐用它。

---

## 订单存储（三选一）

通过 `ORDER_STORE` 切换，适配器都在 `lib/store/`：

| 值 | 适用 | 说明 |
| --- | --- | --- |
| `file` | 本地开发、自托管服务器 / Docker | 写 `.data/orders.json`，进程内互斥 + 临时文件原子替换 |
| `upstash` | Vercel / 边缘运行时 | 走 Upstash Redis REST，零依赖，免费额度够一天几百单 |
| `cloudbase` | 腾讯云开发 | 需要 `npm i @cloudbase/node-sdk`，集合名 `orders` |
| `memory` | 只用来演示 | 重启即丢 |

要换成 MySQL / Postgres / D1，只需要照着 `lib/store/types.ts` 的接口再写一个适配器，然后在 `lib/store/index.ts` 里挂上。

---

## Twikoo 留言

站内用官方前端 SDK 嵌入（`components/TwikooComments.tsx`），后端用 Twikoo 自己的云函数。

**CloudBase 方案（推荐，跟你现在的栈一致）**

1. 打开 Twikoo 官方文档的「腾讯云开发部署」页面，在你**已经建好**的 CloudBase 环境里点「部署云函数」（一键部署，函数名 `twikoo`）。
2. 在云函数的环境变量里填 `TWIKOO_THINKJS` 之类按文档要求；数据库集合自动创建。
3. 云开发控制台 → 环境 → 复制**环境 ID**。
4. 在站点环境变量里填：
   ```ini
   NEXT_PUBLIC_TWIKOO_ENV_ID=你的环境ID
   ```
5. 重新部署，打开首页底部「馆内留言」即可看到留言板。

**Vercel + MongoDB 方案**：Twikoo 官方文档里有 Vercel 一键部署，部署完拿到函数地址，填到：

```ini
NEXT_PUBLIC_TWIKOO_ENDPOINT=https://twikoo-xxx.vercel.app
```

`NEXT_PUBLIC_TWIKOO_ENDPOINT` 优先级高于 `NEXT_PUBLIC_TWIKOO_ENV_ID`。

没有配置时，留言区会显示一张「还在装订中」的说明卡 —— 访客不会看到报错。

---

## 收款：支付宝

用的是**电脑网站支付**（`alipay.trade.page.pay`），用户在浏览器里跳转支付宝收银台。

1. 在 [支付宝开放平台](https://open.aliyun.com/) 创建网页/移动应用，签约「电脑网站支付」。
2. 生成应用私钥（推荐 RSA2 / PKCS8），上传应用公钥，再把**支付宝公钥**抄下来。
3. 填环境变量：

```ini
ALIPAY_APP_ID=2021xxxxxxxxxxxx
# 应用私钥：带 -----BEGIN PRIVATE KEY----- 的 PEM 或者一行 base64 都行
ALIPAY_PRIVATE_KEY=MIIEvQIBADANBg...
# 支付宝公钥（不是你的应用公钥！）
ALIPAY_PUBLIC_KEY=MIIBIjANBgkq...
# 沙箱环境用：https://openapi-sandbox.dl.alipaydev.com/gateway.do
ALIPAY_GATEWAY=https://openapi.alipay.com/gateway.do
```

4. 在开放平台把这个地址配成**授权回调/异步通知**：
   - 异步通知（由程序自动带上，不用手填，但要求公网 https）：`https://你的域名/api/pay/alipay/notify`
   - 同步跳转：`https://你的域名/orders/订单号?paid=1&from=alipay`

程序做的事：签名拼 URL → 跳收银台 → 回调验签（RSA2）→ 校验 `app_id`、`trade_status`、金额 → 幂等落库 → 回纯文本 `success`。如果回调没到，用户从支付宝跳回来的那一页会自动调 `alipay.trade.query` 主动核对一次。

**注意**：`ALIPAY_PRIVATE_KEY` 是你的**应用私钥**，`ALIPAY_PUBLIC_KEY` 是**支付宝公钥**，两个最容易填反。

---

## 收款：微信支付

用的是 **APIv3 · Native 扫码支付**：服务端下单拿 `code_url`，生成二维码给用户扫。

需要商户号 + 与商户号绑定的 AppID + APIv3 密钥 + 商户 API 证书。

```ini
WECHAT_MCH_ID=1900000109
WECHAT_APP_ID=wx8888888888888888
WECHAT_MCH_SERIAL_NO=证书序列号
WECHAT_MCH_PRIVATE_KEY=apiclient_key.pem 的内容
WECHAT_API_V3_KEY=32 字节的 APIv3 密钥
WECHAT_PLATFORM_PUBLIC_KEY=微信支付公钥
```

- 回调地址：`https://你的域名/api/pay/wechat/notify`（必须是 **https + 已备案域名**，微信才会回调）
- 程序做的事：`WECHATPAY2-SHA256-RSA2048` 请求签名 → 下单 → 二维码 → 回调验签 + AES-256-GCM 解密 → 幂等落库 → 返回 `{"code":"SUCCESS"}`
- 支付页每 3 秒轮询一次订单状态，付款成功后自动跳转

**演示沙箱**：两个渠道任一的密钥不完整时，`payConfig()` 判定为非生产环境就开启模拟支付；生产环境想强制关闭模拟支付：

```ini
PAYMENT_DEMO=false
```

想手工联调又不想真收钱，本地设 `PAYMENT_DEMO=true` 即可。

---

## 后台怎么用

1. 设置 `ADMIN_TOKEN=<足够长的随机串>`（不设置 = 后台关闭）。
2. 打开 `/admin`，输入令牌（存在这台浏览器的 localStorage 里）。
3. 你会看到：
   - 顶部四个数：全部委托、待处理退款、正在找、已收费用
   - 按状态筛选、按订单号 / 书名 / 联系方式搜索
   - 每笔单可以：「确认收款」（用于收款码人工核销）、「标记已交付」、「同意退款」、「驳回退款」、「取消订单」，都可以带一句给读者的说明

退款通过后，读者在订单页刷新就能看到「已退款」和你的说明。

---

## 改内容：书名、文案、配色

| 想改什么 | 改哪里 |
| --- | --- |
| 站名、标语、联系方式、免责声明、统计数字 | `data/site.ts` |
| 书架上的样书（含封面配色、版式、馆藏编号） | `data/books.ts` |
| 价格与分段 | `lib/pricing.ts` |
| 配色、字体、按钮、目录卡样式 | `tailwind.config.ts`、`app/globals.css` 顶部变量 |
| 首页各段文案与顺序 | `app/page.tsx` |
| 阅读者插画 / 书脊墙 | `components/ReaderScene.tsx`、`components/SpineWall.tsx` |

**换成真实书籍封面**：`data/books.ts` 里给某本书加 `coverUrl`（`/public` 下的路径或 https 图链），`BookCover` 会自动优先用真实封面，加载失败再退回铅字版。

---

## 目录结构

```
app/
  page.tsx                 首页
  find/page.tsx            委托寻书
  pay/[no]/page.tsx        支付页
  orders/page.tsx          订单查询
  orders/[no]/page.tsx     订单详情（含退款入口、时间轴）
  admin/page.tsx           后台
  api/
    orders/                下单、查单、申请退款
    pay/                   发起支付、状态轮询、主动核对、演示确认
      alipay/notify/       支付宝异步通知
      wechat/notify/       微信支付回调
    admin/                 后台接口（令牌校验）
    health/                健康检查
components/                BookCover / Bookshelf / ReaderScene / 表单 / 支付面板 / 后台面板 …
lib/
  pricing.ts               阶梯计价
  orders.ts                订单领域逻辑（下单、标记支付、退款、后台操作）
  status.ts                状态文案与配色（客户端可安全引用）
  store/                   file / upstash / cloudbase / memory 适配器
  pay/                     alipay.ts、wechat.ts、config.ts
  format.ts / util.ts      格式化与订单号工具
data/                      站点文案、样书数据
Dockerfile                 CloudBase Run / 容器部署
.env.example               所有环境变量说明
```

---

## 上线前请自查

- [ ] `PUBLIC_BASE_URL` 是正式 https 域名（支付回调全靠它）
- [ ] Vercel 上 `ORDER_STORE=upstash`；CloudBase 上 `ORDER_STORE=cloudbase` + 装了 `@cloudbase/node-sdk`
- [ ] `ADMIN_TOKEN` 是一串足够长的随机字符，没写进任何公开仓库
- [ ] 支付宝 / 微信的**异步通知地址**在商户后台配置正确，且外网能访问（可用 `curl -X GET https://域名/api/health` 先确认站点活着）
- [ ] 用真实小额订单跑一遍：下单 → 支付 → 回调 → 订单页显示「已支付」→ 申请退款 → 后台同意
- [ ] 免责声明与联系方式换成你自己的（`data/site.ts`）
- [ ] 页面文案里的「二十万册电子书」「12 小时」等数字按你的真实情况改掉
- [ ] 备案与合规：如果你在境内提供服务，域名备案、经营性资质、税务与退款规则要自己确认清楚
- [ ] **版权**：这个站卖的是「帮你找书的劳务」，不提供、不销售电子文件本身。交付内容请落在合法可获取的渠道与线索上，这条线不要踩过去

---

## 免责声明（站点页脚原文）

> 费用不是卖书的费用，而是我帮用户找到它想要的电子书的劳动费用。

另外两条补充条款写在 `data/site.ts` 的 `disclaimer.detail` 里，可以按你的实际情况调整措辞。

---

有问题先看 `/api/health`：它会告诉你当前用的是哪种存储、支付通道是否就绪、留言区是否接通。
