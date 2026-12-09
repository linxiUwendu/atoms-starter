# Atoms Demo

类 Atoms 的 vibe coding 演示：**Vue 3 + NestJS + SQLite**，pnpm monorepo。

## 仓库结构

```text
atoms-demo/
├── apps/
│   ├── frontend/          # Vue 3 工作台 + Sandpack 预览
│   └── backend/           # NestJS API + 生成编排 + SQLite
├── packages/
│   └── shared/            # 共享类型、JSON 解析、API 路径
├── docs/
│   └── LLM_ATOMS_API.md   # Atoms Router 可用性评估
└── package.json           # 根脚本（dev / build / test / lint）
```

## 安装与开发

```bash
corepack enable
pnpm install       # workspace 会一并安装 apps/*、packages/*；postinstall 会编译 shared
# 等价：pnpm run setup
pnpm dev
```

> 请勿在根 `package.json` 定义名为 `install` 且再次调用 `pnpm -r install` 的脚本，否则会与 pnpm 生命周期互相触发形成死循环。

- 首页：http://localhost:5173/
- 工作台：http://localhost:5173/p/{projectId} → **生成预览**
- API：http://localhost:3000/api/health

## 测试（按阶段）

```bash
pnpm test    # shared 解析单测 + backend 单测
pnpm lint
pnpm build
```

## LLM / API Key 配置

在 **仓库根目录** 创建 `.env`（参考 `.env.example`），详见 [docs/ENV.md](./docs/ENV.md)。

- **OpenAI**：`OPENAI_API_KEY=sk-...`，`LLM_PROVIDER=openai` 或 `auto`
- **Atoms Router**：`ATOMS_ROUTER_API_KEY=...`
- **离线演示**：`LLM_PROVIDER=mock`

## Docker

```bash
docker compose up --build
```