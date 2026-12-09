FROM node:22-bookworm-slim AS build

RUN corepack enable && corepack prepare pnpm@10.12.1 --activate

WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc ./
COPY packages/shared/package.json packages/shared/
COPY apps/frontend/package.json apps/frontend/

RUN pnpm install --frozen-lockfile --filter frontend...

COPY packages/shared packages/shared
COPY apps/frontend apps/frontend/
RUN pnpm --filter @atoms-demo/shared build
ENV VITE_API_BASE_URL=/api
RUN pnpm --filter frontend run build

FROM nginx:1.27-alpine

COPY apps/frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/frontend/dist /usr/share/nginx/html

EXPOSE 80