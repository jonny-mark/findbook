# ─────────────────────────────────────────────
# 灯下寻书 · 容器镜像
# 用于腾讯云开发 CloudBase Run（云托管）或任意容器平台。
#
# 构建（默认即可）：
#   docker build -t lamp-and-shelf .
# 带 Twikoo / ICP 构建（NEXT_PUBLIC_* 会被打进前端产物，只能在构建期给）：
#   docker build -t lamp-and-shelf \
#     --build-arg NEXT_PUBLIC_TWIKOO_ENV_ID=你的环境ID \
#     --build-arg NEXT_PUBLIC_ICP=粤ICP备xxxxxxx号 .
# 运行：
#   docker run -d -p 3300:3000 --name lamp-and-shelf \
#     -e PUBLIC_BASE_URL=http://127.0.0.1:3300 \
#     -e ADMIN_TOKEN=换掉我 -e ORDER_STORE=file -e ORDER_DATA_DIR=/data \
#     -e PAYMENT_DEMO=true -v lamp-and-shelf-data:/data lamp-and-shelf
# ─────────────────────────────────────────────

FROM node:26-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# NEXT_PUBLIC_* 在 next build 时内联进产物，必须在这一层给
ARG NEXT_PUBLIC_TWIKOO_ENV_ID=""
ARG NEXT_PUBLIC_TWIKOO_ENDPOINT=""
ARG NEXT_PUBLIC_ICP=""
ENV NEXT_PUBLIC_TWIKOO_ENV_ID=$NEXT_PUBLIC_TWIKOO_ENV_ID \
    NEXT_PUBLIC_TWIKOO_ENDPOINT=$NEXT_PUBLIC_TWIKOO_ENDPOINT \
    NEXT_PUBLIC_ICP=$NEXT_PUBLIC_ICP

COPY package.json package-lock.json* ./
# 显式带上 devDependencies：构建需要 typescript / tailwind
RUN npm ci --include=dev --no-audit --no-fund || npm install --include=dev --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:26-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    ORDER_DATA_DIR=/data
RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001 \
    && mkdir -p /data && chown nextjs:nodejs /data
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
