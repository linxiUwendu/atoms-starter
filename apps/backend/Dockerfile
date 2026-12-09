FROM node:22-bookworm-slim AS build

RUN corepack enable && corepack prepare pnpm@10.12.1 --activate

WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc ./
COPY packages/shared/package.json packages/shared/
COPY apps/backend/package.json apps/backend/

RUN pnpm install --frozen-lockfile --filter backend...

COPY packages/shared packages/shared
RUN pnpm --filter @atoms-demo/shared build

COPY apps/backend apps/backend/
RUN pnpm --filter backend run build
RUN pnpm --filter backend deploy --prod /app/out
RUN cp -r apps/backend/dist /app/out/dist

FROM node:22-bookworm-slim AS runtime

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV DATABASE_PATH=/app/data/atoms.sqlite

COPY --from=build /app/out ./

RUN mkdir -p /app/data

EXPOSE 3000

CMD ["node", "dist/main.js"]