# Atoms Demo

类 Atoms 的 vibe coding 演示：**Vue 3 + NestJS + SQLite**。当前阶段包含项目创建、`/p/:id` 工作台布局、对话消息与项目信息的持久化。

## 结构

- `frontend/` — Vue 3 + TypeScript + Vue Router + ESLint
- `backend/` — NestJS + TypeORM + better-sqlite3 + ESLint
- `docker-compose.yml` — 部署空壳（frontend nginx + backend API）

## 本地开发

```bash
# 后端
cd backend
npm install
npm run start:dev

# 前端（新终端）
cd frontend
npm install
npm run dev
```

前端开发服务器将 `/api` 代理到 `http://localhost:3000`。

- 首页：http://localhost:5173/
- 工作台：http://localhost:5173/p/{projectId}
- 健康检查：http://localhost:3000/api/health

## 代码检查

```bash
cd frontend && npm run lint
cd backend && npm run lint
```

## Docker 部署（空壳）

```bash
docker compose up --build
```

- 前端：http://localhost:8080
- API：http://localhost:3000/api/health

SQLite 数据保存在 Docker volume `backend-data`。

## API 摘要

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/health` | 健康检查 |
| POST | `/api/projects` | 创建项目 |
| GET | `/api/projects/:id` | 获取项目（含消息） |
| PATCH | `/api/projects/:id` | 更新标题 |
| POST | `/api/projects/:id/messages` | 追加消息 |