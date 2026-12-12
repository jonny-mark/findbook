# ─────────────────────────────────────────────
# 灯下寻书 · 容器镜像
# 用于腾讯云开发 CloudBase Run（云托管）或任意容器平台。
# 构建：docker build -t lamp-and-shelf .
# 运行：docker run -p 3000:3000 --env-file .env.production lamp-and-shelf
# ─────────────────────────────────────────────

FROM node:20-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json* ./
# 显式带上 devDependencies：构建需要 typescript / tailwind
RUN npm ci --include=dev --no-audit --no-fund || npm install --include=dev --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
