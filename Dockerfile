FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY web/apps/admin-app/package.json ./web/apps/admin-app/
COPY web/apps/tenant-app/package.json ./web/apps/tenant-app/
COPY web/packages/ui/package.json ./web/packages/ui/
COPY web/packages/utils/package.json ./web/packages/utils/
COPY web/packages/config/package.json ./web/packages/config/
RUN pnpm install --frozen-lockfile

FROM base AS builder
ENV NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
ENV NEXT_PUBLIC_APP_NAME=QuantHire
ENV NEXT_PUBLIC_APP_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm turbo build -- --no-lint

FROM base AS admin-runner
WORKDIR /app/web/apps/admin-app
COPY --from=builder /app/node_modules /app/node_modules
COPY --from=builder /app/web/apps/admin-app/.next ./.next
COPY --from=builder /app/web/apps/admin-app/public ./public
COPY --from=builder /app/web/apps/admin-app/package.json ./
COPY --from=builder /app/web/apps/admin-app/next.config.ts ./
COPY --from=builder /app/web/packages /app/web/packages
COPY --from=builder /app/package.json /app/package.json
COPY --from=builder /app/pnpm-workspace.yaml /app/pnpm-workspace.yaml
COPY --from=builder /app/tsconfig.base.json /app/tsconfig.base.json
EXPOSE 3000
ENV NODE_ENV=production
CMD exec node /app/node_modules/.pnpm/next@*/node_modules/next/dist/bin/next start

FROM base AS tenant-runner
WORKDIR /app/web/apps/tenant-app
COPY --from=builder /app/node_modules /app/node_modules
COPY --from=builder /app/web/apps/tenant-app/.next ./.next
COPY --from=builder /app/web/apps/tenant-app/public ./public
COPY --from=builder /app/web/apps/tenant-app/package.json ./
COPY --from=builder /app/web/apps/tenant-app/next.config.ts ./
COPY --from=builder /app/web/packages /app/web/packages
COPY --from=builder /app/package.json /app/package.json
COPY --from=builder /app/pnpm-workspace.yaml /app/pnpm-workspace.yaml
COPY --from=builder /app/tsconfig.base.json /app/tsconfig.base.json
EXPOSE 3001
ENV NODE_ENV=production
CMD exec node /app/node_modules/.pnpm/next@*/node_modules/next/dist/bin/next start --port 3001
