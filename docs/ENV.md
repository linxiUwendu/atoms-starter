# 环境变量与 API Key 配置

## 配置文件放哪？

在 **仓库根目录**（与 `package.json` 同级）创建：

```bash
cp .env.example .env
```

后端启动时会自动加载：

1. `atoms-demo/.env`（根目录，**推荐**）
2. `atoms-demo/apps/backend/.env`（仅跑 backend 时可选）

修改后请 **重启** `pnpm dev:backend` 或 `pnpm dev`。

## OpenAI API Key

```env
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-proj-...
OPENAI_MODEL=gpt-4o-mini
```

或使用 `LLM_PROVIDER=auto` 且只配置 `OPENAI_API_KEY`，会优先走 OpenAI。

## Atoms Router Key

```env
LLM_PROVIDER=atoms
ATOMS_ROUTER_API_KEY=...
ATOMS_MODEL=claude-sonnet-5-5
```

在 [Atoms Router 控制台](https://router.atoms.dev/) 创建 Key。

## 无 Key 本地演示

```env
LLM_PROVIDER=mock
```

将使用内置 Mock，不访问外网。