# LLM 集成评估：Atoms Router API

## 结论（可用于本 Demo）

**可以使用 Atoms 提供的 LLM API**，推荐走 **Atoms Router**（与 Atoms 控制台/API Key 体系一致），而不是尝试调用「在 Atoms 里点生成应用」的非公开产品内部接口。

| 能力 | 是否可用于 atoms-demo | 说明 |
|------|----------------------|------|
| **Atoms Router 文本模型** | ✅ 推荐 | `POST https://router.atoms.dev/api/v1/messages`，Anthropic Messages 兼容 |
| **多模型路由** | ✅ | 通过 `model` 字段切换，如 `claude-sonnet-5-5`、`gpt-6.1-sol` |
| **Atoms 产品内「一键建站」API** | ❌ 未找到公开文档 | 属于平台工作流，不适合作为后端可编程接口依赖 |
| **无 Key 本地开发** | ✅ | 设置 `LLM_PROVIDER=mock`，走内置 Mock 输出 |

## 接入方式（本项目实现）

后端 `apps/backend/src/llm/atoms-router.llm.ts`：

- 端点：`${ATOMS_ROUTER_BASE_URL}/api/v1/messages`（默认 `https://router.atoms.dev`）
- 鉴权：`Authorization: Bearer ${ATOMS_ROUTER_API_KEY}`
- Header：`anthropic-version: 2023-06-01`
- Body：`{ model, max_tokens, system, messages }`

环境变量见根目录 `.env.example`。

## 与笔试 70 美元额度的关系

HR 流程中的 Atoms 平台额度主要用于 **atoms.dev 控制台体验**；**Router API Key** 一般在 Router 控制台单独创建（同一生态，计费/额度以控制台为准）。Demo 开发阶段可先用 `LLM_PROVIDER=mock` 保证可测，再切换真实 Key 做联调。

## 风险与取舍

1. **响应格式**：需从 `content[].text` 抽取 JSON；已实现 `withGenerationFallback` 兜底。
2. **模型命名**：以 Router 文档/控制台为准，必要时调整 `ATOMS_MODEL`。
3. **非流式**：当前实现为一次性 completion；后续可改为 Router 流式以降低首字节延迟。

## 参考

- [Atoms Router](https://router.atoms.dev/)
- 产品说明：[atoms.dev/llms-full.txt](https://atoms.dev/llms-full.txt)