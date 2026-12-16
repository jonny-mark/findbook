# 灯下寻书 · Lamp & Shelf

一间安静的书阁。你说出想要的那本书，猎户放出一只动物去找，找到就叼回来给你。

**打赏三档 = 三位伙计**：西班牙猎犬 ¥2.99（方圆 20km · 嗅觉 18 · 约 60 分钟）、响尾蛇 ¥3.99（方圆 40km · 嗅觉 38 · 约 10 分钟）、美洲猎豹 ¥4.99（方圆 100km · 嗅觉 58 · 约 3 分钟）。

> **交付边界（这是这个项目最重要的一段）。**
> 猎物的优先级是：① 运营方自有/已获授权的文件 → ② **公有领域全本（Internet Archive 上明确 `NOT_IN_COPYRIGHT` 的条目，下载真实 EPUB/TXT 交付）** → ③《寻书档案》（书目信息 + 合法获取渠道）。
> 第 ② 档是**真的给文件**：动物把 EPUB（或纯文本）下载下来放进 `files/`，用户拿签名链接在 24 小时内下载，`content-type` 就是 `application/epub+zip`。
> **z-library 及同类盗版源一律没有接入**，代码里没有任何抓取、转存、代理盗版文件的路径。这不是技术限制，是底线：一旦接上，「不传播受版权保护的电子书文件」这条就当场破产，站上那两份协议反而成为对自己不利的证据。
> 需要更多真文件，只有两条合法路径：把有分发权的文件放进 `ORDER_DATA_DIR/own/`（`DISTRIBUTION_MODE=own-files`），或者扩展 `lib/publicDomain.ts` 去接更多公版库（Gutenberg、Standard Ebooks、中文公版库）。

> **先说清楚交付的是什么。**
> 初步搜索走的是**真实图书元数据源**（Google Books / Open Library / 内置馆藏库），拿到的是书名、作者、出版社、ISBN、目录——这些是公开信息。
> 打赏之后动物叼回来的是一份《寻书档案》：书目信息 + 目录预览 + 这本书**合法获取的每一条路**（公版全文、图书馆馆藏、借阅、正版购买）。
> 它**不含任何受版权保护的电子书文件**。这不是技术限制，是刻意的设计：你站点上挂的《免责声明》《用户协议》原文写明「不主动提供、存储、上传、复制、传播任何受著作权保护的电子书文件，亦不提供未经授权的网盘链接、下载地址、提取码」——如果交付物反过来做，这两份文件反而会成为对自己不利的证据。
> 如果你自己拥有某些书的分发权（公版、自有版权、作者授权），把文件放进 `ORDER_DATA_DIR/own/` 并设 `DISTRIBUTION_MODE=own-files`，同一套 24 小时签名下载、7 天清理的管道就会改送你的文件。

![首页](docs/home.jpg)

| 开始搜索 | 已交付的搜索记录 | 后台 |
| --- | --- | --- |
| ![开始搜索](docs/search.jpg) | ![搜索记录](docs/order.jpg) | ![后台](docs/admin.jpg) |

打赏三档与猎物（《寻书档案》）长这样：

| 打赏档位 | 寻书档案 |
| --- | --- |
| ![三档打赏](docs/tiers.jpg) | ![寻书档案](docs/dossier.jpg) |

---

## 目录

- [功能清单](#功能清单)
- [三分钟跑起来](#三分钟跑起来)
- [用 Docker 跑](#用-docker-跑)
- [业务流与状态机](#业务流与状态机)
- [它到底交付了什么](#它到底交付了什么)
- [浏览器身份与「我的搜索记录」](#浏览器身份与我的搜索记录)
- [后台：/admin=jonny](#后台adminjonny)
- [支付配置](#支付配置)
- [Twikoo 留言](#twikoo-留言)
- [部署：Vercel](#部署vercel)
- [部署：CloudBase / 容器](#部署cloudbase--容器)
- [环境变量](#环境变量)
- [改内容](#改内容)
- [目录结构](#目录结构)
- [上线前自查](#上线前自查)

---

## 功能清单

**C 端**

| 页面 | 路由 | 内容 |
| --- | --- | --- |
| 主页 | `/` | 猎户与动物家族（SVG 动画：呼吸/摇尾/吐信/嗅地）、四步流程、三档打赏档案卡、书架（文学/艺术/古典/诗歌/数学，含不常见的外国书）、线索清单、常见问题、Twikoo 留言 |
| 开始搜索 | `/search` | 免费初步搜索 → 结果卡（封面、作者、出版社、ISBN、页数、**目录以「目录页样张」呈现**、开头一句、原始记录链接） |
| 确认与打赏 | `/tip?ref=…` | 确认书目 → 选动物 → 支付前留言 → 联系方式 → 勾选《免责声明》《用户协议》→ 打赏 |
| 支付 | `/pay/[搜索编号]` | 支付宝／微信／演示沙箱 |
| 我的搜索记录 | `/orders` | **只展示近三个月**；动物搜索进度、下载入口、售后入口 |
| 搜索详情 | `/orders/[编号]` | 状态、进度条倒计时、下载（24 小时）、放弃搜索／申请售后、时间轴 |
| 售后沟通 | `/orders/[编号]/after-sales` | 买家留言（可留微信）+ 猎户回复，双方可见 |
| 条款 | `/legal/disclaimer`、`/legal/terms` | 《免责声明》《用户协议》全文 |

**管理端**（`/admin=jonny`）

- **打赏页**：全部搜索记录，按状态／日期／关键词筛选；状态、时间、用户信息（邮箱、微信、手机、浏览器 ID、UA）、留言、售后原因、浏览器指纹；操作：人工确认收款、立刻结算（调试）、回复买家、斥责动物并退款、驳回售后
- **售后页**：只列走过售后的搜索记录，买家留言与猎户回复成对话流，可直接回复／退款／驳回
- **支付模块配置**：支付宝、微信两栏表单，保存立即生效；密钥只显示尾号，留空不覆盖，填 `__CLEAR__` 清空

**其他**：搜索编号即凭证、24 小时签名下载链接、文件 7 天自动清理、限流、`/api/health`、`robots.txt`、`sitemap.xml`。

---

## 三分钟跑起来

```bash
npm install
cp .env.example .env.local     # 本地可以先什么都不填
npm run dev                    # http://127.0.0.1:3100
```

不填环境变量时：记录存 `.data/orders.json`、支付走**演示沙箱**、后台账号密码用 `jonny9 / tyuinsadbhsf&nj`、留言区显示「装订中」。

想快速看完整流程，在 `.env.local` 里加一行演示提速：

```ini
HUNT_TIME_SCALE=0.05      # 3 分钟 → 9 秒
HUNT_SUCCESS_RATE=0.92    # 8% 概率空手而归，用来验退款
```

---

## 用 Docker 跑

```bash
docker compose up -d --build     # → http://127.0.0.1:3300
docker compose logs -f
docker compose down              # 搜索记录留在 volume 里
```

- 数据落在命名 volume `lamp-and-shelf_lamp-data`（容器内 `/data`），重建不丢
- 换端口：`HOST_PORT=8080 docker compose up -d`
- 改后台密码：`ADMIN_PASSWORD=... docker compose up -d`
- **`NEXT_PUBLIC_*` 是构建期变量**（Twikoo 环境 ID、备案号会被打进前端产物），改了要带 `--build`
- 目录名是中文时 compose 推不出项目名，所以文件里显式写了 `name: lamp-and-shelf`

---

## 业务流与状态机

```
        ① 填线索（免费）
              │
        ② 初步搜索：Google Books / Open Library / 馆藏库
              │  展示 封面·作者·出版社·ISBN·目录
              ▼
        确认这本 → 选动物 → 留言 → 勾选两份条款
              │
        ③ 打赏（支付宝／微信／演示沙箱）
              ▼
   ┌──────────────────┐
   │   searching      │  搜索中（进度条 + 倒计时）
   └───┬──────────┬───┘
       │放弃搜索   │ 到点结算
       ▼          ▼
  gave_up      found? ──yes──► delivered 已叼着猎物回归（下载 24 小时）
 放弃搜索          │              │
 （退款）          └──no──► failed │申请售后
                  搜索失败·已退赏金 ▼
                              after_sales 猎户审核中（售后沟通）
                                  │
                       ┌──────────┴──────────┐
                  退款成立                 驳回
                       ▼                     ▼
   refunded（猎户已经斥责动物，并归还用户打赏金）  after_sales_rejected
```

| 状态 | 文案 | 说明 |
| --- | --- | --- |
| `awaiting_tip` | 待打赏 | 搜索记录已生成，价格锁定 |
| `searching` | 搜索中 | 已到账，动物出门，带预计归返时间 |
| `delivered` | 已叼着猎物回归 | 下载链接 24 小时有效 |
| `gave_up` | 放弃搜索 | 买家在搜索中途叫回动物，赏金退回 |
| `failed` | 搜索失败 · 赏金已退还 | 空手而归，全额退赏金 + 道歉 |
| `after_sales` | 猎户审核中 | 已交付后申请售后 |
| `refunded` | 猎户已经斥责动物，并归还用户打赏金 | 售后成立 |
| `after_sales_rejected` | 猎户驳回售后 · 交易完成 | 售后不成立 |

**退款规则**：初步搜索免费、书目信息全部给到，所以「确认书目 + 打赏」之后不能无条件退款——能拿回赏金的路径只有三条：搜索失败、搜索中途放弃、售后成立。

---

## 它到底交付了什么

打赏结算后，服务端生成一份**自包含 HTML 档案**（可直接打印成 PDF），内容：

1. 书名、副标题、作者、出版社、出版年、ISBN、页数、语言、分类
2. 内容简介
3. 目录预览
4. **合法获取渠道**：公版全文（Project Gutenberg / Internet Archive / ctext）、国家图书馆馆藏检索、Open Library 借阅、豆瓣版本与书评
5. 搜索编号、打赏金额、生成时间、售后入口

交付物分三种（`hunt.fileKind`）：

| 类型 | 触发条件 | 用户下载到的 |
| --- | --- | --- |
| `public-domain` | 书在 Internet Archive 且 `possible-copyright-status = NOT_IN_COPYRIGHT`、无 `access-restricted-item` | 真的 EPUB／纯文本全本（3MB 级的 epub，`application/epub+zip`） |
| `own-file` | `DISTRIBUTION_MODE=own-files` 且 `own/` 下有文件 | 你自己放进去的文件 |
| `dossier` | 其余情况 | 《寻书档案》HTML（书目 + 目录页 + 合法渠道） |

想要只走档案、连公版文件也不给：`DISTRIBUTION_MODE=dossier-only`。

存储与有效期：

- 文件落在 `ORDER_DATA_DIR/files/`，文件名 `<搜索编号>-dossier.html`
- 下载链接是 **HMAC 签名令牌**，内含搜索编号与到期时间，服务端二次校验记录状态
- **24 小时**后链接失效（`DOWNLOAD_TTL_HOURS`），**7 天**后文件删除（`FILE_RETENTION_DAYS`），删除在交付与下载时顺带清理，不需要定时任务
- `DISTRIBUTION_MODE=own-files` 时，若 `OWN_DIR`（默认 `ORDER_DATA_DIR/own/`）里存在以 ISBN 或搜索编号开头的 `pdf/epub/mobi/azw3/txt/md/zip`，就交付那个文件——这是给拥有分发权的运营方留的口子

---

## 界面用词与路由

页面上一律叫**搜索记录 / 搜索编号**（不打赏的话，你留下的就只是一条搜索结果）。
但路由与内部类型仍沿用 `/orders`、`Order`、`orderNo` —— 改路由会牵连已发出的下载链接与外部收藏，
所以这一版只统一了文案。要连 URL 一起改，把 `app/orders` 重命名成 `app/records`，
再全局搜 `/orders` 与 `orderNo` 替换即可。

## 浏览器身份与「我的搜索记录」

- 首次访问由 `middleware.ts` 发一枚匿名 cookie `ls_reader`（`r_` + 32 位十六进制，httpOnly，一年有效）
- 搜索记录写入时带上这个 id；`/orders` 只列**近三个月**、属于当前浏览器的记录
- 不收集手机号、不建画像；换浏览器／清缓存后列表就空了，但**搜索编号本身仍可打开对应页面**
- 「最近一次」不需要登录，刷新页面状态会自己走到最新

---

## 后台：/admin=jonny

入口地址就是域名后面拼 `/admin=jonny`（不在任何导航里，`robots.txt` 里也 disallow 了）。

```ini
ADMIN_USERNAME=jonny9
ADMIN_PASSWORD=tyuinsadbhsf&nj   # 上线前务必改
```

登录后：

- 会话是 HTTP-only cookie，HMAC 签名，12 小时过期
- 打赏页可按状态／日期／关键词筛；每笔能看到用户联系方式、浏览器 ID、UA、留言、售后原因
- 「立刻结算（调试用）」把还没到点的搜索提前结束——本地演示很有用
- 「斥责动物并退款」= 售后成立：改状态 + 记退款 + 自动往售后对话里补一句说明
- 退款**只改状态与账目**，真金白银请在支付宝／微信商户后台手动操作（或自行接退款 API，扩展点在 `lib/pay/`）

---

## 支付配置

两种方式，**后台保存的优先于环境变量**：

1. `/admin=jonny` → 支付模块配置 → 分别填支付宝 / 微信 → 保存立即生效
2. 或直接给环境变量（见 `.env.example`）

| 渠道 | 需要的字段 | 回调地址 |
| --- | --- | --- |
| 支付宝（电脑网站支付，RSA2） | APPID、应用私钥、支付宝公钥、网关 | `/api/pay/alipay/notify` |
| 微信支付（APIv3 Native 扫码） | 商户号、AppID、证书序列号、商户私钥、APIv3 密钥、支付公钥 | `/api/pay/wechat/notify` |

两者都没配时，非生产环境自动进**演示沙箱**（生产环境要 `PAYMENT_DEMO=true` 才开）。配好后沙箱自动消失；想彻底关掉就设 `PAYMENT_DEMO=false`。

签名与验签全部用 `node:crypto` 手写（支付宝 RSA2 / 微信 `WECHATPAY2-SHA256-RSA2048` + 回调 AES-256-GCM 解密），没有第三方 SDK。

---

## Twikoo 留言

```ini
NEXT_PUBLIC_TWIKOO_ENV_ID=你的云开发环境ID
# 或自建：NEXT_PUBLIC_TWIKOO_ENDPOINT=https://xxx.vercel.app
```

没配置时留言区是一张「装订中」的说明卡，不会白屏。部署步骤见 [Twikoo 官方文档](https://twikoo.js.org/)：CloudBase 一键部署云函数，或 Vercel + MongoDB。

---

## 部署：Vercel

**先跑一遍自检**（它会直接告诉你哪一项没配好）：

```bash
npm run preflight
```

### 步骤

1. **代码进仓库**：`git remote add origin <你的仓库> && git push -u origin main`
2. **建 Upstash Redis**（Vercel 没有持久磁盘，订单必须放外面）：
   - Vercel 控制台 → Storage → Create → Upstash Redis（或去 upstash.com 建库）
   - 拿到 `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`
3. **Vercel 导入仓库**（框架自动识别 Next.js）
4. **配环境变量**（Production + Preview 都填）：

```ini
PUBLIC_BASE_URL=https://你的域名
ORDER_STORE=upstash
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
ADMIN_USERNAME=换成你的
ADMIN_PASSWORD=换成随机串
APP_SECRET=32位以上随机串
DOWNLOAD_SECRET=32位以上随机串
HUNT_TIME_SCALE=1
HUNT_SUCCESS_RATE=0.88
NEXT_PUBLIC_TWIKOO_ENV_ID=...
# 支付密钥填后台，或在这里填 ALIPAY_* / WECHAT_*
```

5. **部署 → 绑域名 → 回来改 `PUBLIC_BASE_URL` 成正式域名**
6. 打开 `https://域名/api/health`：`store` 应为 `upstash`，`payment.mode` 应为 `live` 或 `demo`
7. 再跑一遍 `npm run preflight`（在 CI 或本地带同样的变量跑），确认 0 个 ✗

### Vercel 上的几个特殊处理（代码里已经做好）

| 问题 | 处理 |
| --- | --- |
| 没有持久磁盘 | 订单走 `ORDER_STORE=upstash`；`ORDER_STORE` 不是 upstash 时自检直接报错 |
| 交付物写不进磁盘 | 检测到 `VERCEL` 后**不落盘**：公有领域全本在下载时按 `hunt.source.iaId` 从 Internet Archive 现取并代理给用户（用户仍只看到我们的链接）；《寻书档案》现生成。`lib/delivery.ts` 的 `isDiskless()` |
| 函数默认 10s 超时 | 联网路由（`/api/search`、`/api/download/...`、`/api/orders/...`、`/api/pay/...`）都设了 `maxDuration = 60` |
| 公版 EPUB 几 MB | 走 Node 运行时，`Response` 直接回 Buffer；实测 3.36MB EPUB 正常 |

> 想让交付物在 Vercel 上也「落盘」：换的对象存储接 `lib/delivery.ts` 的 `produceDeliverable` / `readDeliverable` 两处即可。

---

## 部署：CloudBase / 容器

`Dockerfile` 是多阶段构建（standalone 产物 + 非 root + HEALTHCHECK），本地验完可直接推到 CloudBase Run（云托管）。
容器有持久卷，**交付物可以真的落盘**（公版 EPUB 会写到 `/data/files`，比 Vercel 更完整）。

1. CloudBase 控制台 → 云托管 → 新建服务 → 代码仓库或本地目录（用仓库自带 Dockerfile）
2. 端口 `3000`，健康检查 `/api/health`
3. 挂载一个有写权限的卷到 `/data`（`ORDER_DATA_DIR=/data` 是镜像默认值）
4. 环境变量同上，但存储用 CloudBase：

```ini
ORDER_STORE=cloudbase
CLOUDBASE_ENV_ID=...
CLOUDBASE_SECRET_ID=...
CLOUDBASE_SECRET_KEY=...
```

并在 `package.json` 里加 `@cloudbase/node-sdk`（可选依赖，用动态 import 包着，不装只会报可读的错）。

4. 绑定自定义域名，把 `PUBLIC_BASE_URL` 改成它

Apple Silicon 上构建给云端的镜像：`docker build --platform linux/amd64 -t lamp-and-shelf .`

---

## 环境变量

完整清单见 [`.env.example`](.env.example)，关键几项：

| 变量 | 默认 | 作用 |
| --- | --- | --- |
| `HUNT_TIME_SCALE` | `1` | 搜索时长缩放；`0.05` = 快 20 倍（演示用） |
| `HUNT_SUCCESS_RATE` | `0.88` | 命中率，其余按空手而归退款 |
| `DOWNLOAD_TTL_HOURS` | `24` | 下载链接有效期 |
| `FILE_RETENTION_DAYS` | `7` | 交付文件保留天数 |
| `DISTRIBUTION_MODE` | `dossier` | `own-files` 时交付自有文件 |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | `jonny9` / `tyuinsadbhsf&nj` | 后台账号 |
| `APP_SECRET` / `DOWNLOAD_SECRET` | 开发默认值 | 会话与下载签名，上线必须换 |

---

## 改内容

| 想改什么 | 改哪里 |
| --- | --- |
| 站名、标语、猎户自述、四步流程、线索、常见问题 | `data/site.ts` |
| 三档动物的价格、范围、嗅觉、用时、文案 | `lib/animals.ts` |
| 内置馆藏书目（含目录、封面配色、公版来源） | `data/catalog.ts` |
| 《免责声明》《用户协议》全文 | `data/legal.ts` |
| 状态文案与配色 | `lib/status.ts` |
| 猎户与动物的插画 | `components/AnimalFamily.tsx` |
| 书籍封面 | `components/BookCover.tsx`（无图时用铅字封面；有 `coverUrl` 时优先真图） |
| 配色与字体 | `tailwind.config.ts`、`app/globals.css` |

**接真实数据源**：`lib/books.ts` 里 `searchBooks()` 是唯一的入口，已经接好 Google Books 与 Open Library，也支持再加一路（豆瓣、ISBNdb、自己的数据库）——归一化成 `BookMeta` 即可。

**站内不长外链**：搜索结果与确认页里没有任何 `http(s)` 外链——目录页扫描件、版本信息都留在站内展示，合法获取渠道随付费后的《寻书档案》一起交付。这是产品选择，也避免了「用户一看链接就走了」。

**目录长什么样**：不是一串标题，而是排成**书页**——居中的「目录」、双横线、条目用点线连到页码、纸纹与装订阴影，多条目时自动分两栏。
这是**版式示意，不是原书扫描件**（我们没有、也不该拿原书扫描件）：页码由书名与条目序位算出，只为还原版式，页脚会如实标注「版式示意 · 非扫描件」。
同一块版式会出现在三处：搜索结果卡、确认书目页、以及下载下来的《寻书档案》里。

**目录从哪儿来**（按证据强弱依次尝试，界面上如实标注来源）：

1. **内置馆藏库**：`data/catalog.ts` 里手写的目录，质量最好；
2. **原书目录页扫描件**：书在 Internet Archive 有扫描件时，用它的全文索引定位「Contents / 目录」所在页，
   直接给出那一页的图片（可点开在 BookReader 里翻）。这一条最直观，也最能定版本；
3. **Open Library 版本记录**：`/api/books?...jscmd=details` 一次批量查十来个版本，谁有 `table_of_contents` 用谁的；
4. **出版社简介**：`tocFromDescription()` 从简介里认出「第一章 / Chapter 1 / 一、」这类章节行；
5. **都没有时**：摊开「版本与获取」证据块——收录版本数、年份跨度、其他出版方、装帧、主题，
   以及 Open Library 的可读状态（公有领域可全文阅读 / 可在线借阅）和首句，照样能确认是不是同一本。

Google Books 新版 JSON 接口在共享出口 IP 上经常 429，所以代码里带了一条旧版 Atom feed（`lib/googleFeed.ts`）兜底，
中文书的 `dc:description` 常常就是一整段可读简介甚至章节清单。

> 搜索会联网查这几家，冷启动大约 2–6 秒（结果缓存 10 分钟）。界面上那句「猎户在翻目录…」不是装饰。

---

## 目录结构

```
app/
  page.tsx                        主页
  search/page.tsx                 免费初步搜索
  tip/page.tsx                    确认书目 + 打赏（ref 走 HMAC 签名）
  pay/[no]/page.tsx               支付
  orders/page.tsx                 我的搜索记录（近三个月）
  orders/[no]/page.tsx            搜索详情（进度/下载/售后）
  orders/[no]/after-sales/        售后沟通
  legal/[slug]/                   免责声明 / 用户协议
  admin=jonny/page.tsx            后台入口
  api/
    search/                       初步搜索
    orders/                       下单、列表、状态
    orders/[no]/give-up|after-sales
    download/[token]/             24 小时签名下载
    pay/…                         收款、回调、查单
    admin/…                       登录、打赏、售后、支付配置
    health/
components/
  AnimalFamily.tsx                猎户与动物家族（SVG + CSS 动画）
  AnimalTier.tsx                  三档打赏档案卡
  SearchClient / TipClient        搜索与打赏交互
  HuntProgress / OrderActions     进度条与买家操作
  AfterSalesChat                  售后对话
  AdminConsole                    后台三个模块
  BookCover / ShelfGrid / …       铅字封面与书架
lib/
  books.ts                        数据源与结果归一
  orders.ts                       搜索记录领域逻辑（下单/结算/退款/售后）
  delivery.ts                     《寻书档案》、签名下载、7 天清理
  animals.ts  status.ts  money.ts
  store/  docstore.ts  settings.ts  ref.ts  user.ts  adminAuth.ts
data/  catalog.ts  site.ts  legal.ts
middleware.ts                     匿名读者 cookie
Dockerfile  docker-compose.yml    CloudBase / 容器部署
```

---

## 上线前自查

- [ ] `ADMIN_PASSWORD`、`APP_SECRET`、`DOWNLOAD_SECRET` 全部换成随机值
- [ ] `PUBLIC_BASE_URL` 是正式 https 域名（支付回调全靠它）
- [ ] Vercel 上 `ORDER_STORE=upstash`；容器上确认 volume 挂在 `/data`
- [ ] 交付文件目录可写（`ORDER_DATA_DIR/files`），并确认平台不会在重启时清空
- [ ] `HUNT_TIME_SCALE=1`（否则用户会以为搜索是假的）
- [ ] 用真实小额支付跑一遍：搜索 → 打赏 → 回调 → 已叼回 → 下载 → 售后 → 退款
- [ ] `data/legal.ts` 里的【联系邮箱 / 联系方式】【个人 / 公司名称】【约定法院所在地】换成你的
- [ ] 站点文案里的「12 小时」「二十万册」这类数字按真实情况改
- [ ] 版权与合规：只交付书目信息与合法渠道；对公版之外的书籍，不提供文件下载
- [ ] 备案、经营资质、税务与退款规则按当地要求确认

---

## 已知限制

- 交付文件存在本地磁盘：多实例部署时只有生成它的那台能读到，生产建议换对象存储或在前面加一层 CDN + 共享存储
- 限流是单实例内存版，多实例下会被绕过
- 售后消息内嵌在搜索记录里，量大时建议拆成独立集合
- 退款不自动调用支付宝／微信退款接口（需要商户 API v3 的证书与权限），只在后台记账
# findbook
