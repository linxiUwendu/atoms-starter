# 数据模型与流程（类 Atoms，无登录/广告）

## 导航（同级入口）

| 页面 | 作用 |
|------|------|
| 首页 | 一句话创建项目 → 进入构建工作台 |
| 资源 | 浏览模板/示例，一键 Fork 为项目 |
| 项目 | 我的项目卡片列表 → 打开工作台 |
| 定时任务 | 与项目关联的自动化（演示级调度元数据） |

## ER 关系

```text
Resource (模板库，系统种子数据)
    │
    │ sourceResourceId (可选)
    ▼
Project ─────┬──── Message
             ├──── Artifact
             └──── ScheduledTask
```

- **Resource**：只读目录 + Fork，不挂消息。
- **Project**：构建核心；消息、生成产物、任务均归属项目。
- **ScheduledTask**：必须关联 `projectId`（演示：仅存 schedule 配置，不跑真实 cron）。

## 主流程

1. **首页**：`POST /projects` → `/projects/:id`
2. **资源**：`GET /resources` → `POST /resources/:id/fork` → `/projects/:id`
3. **项目**：`GET /projects` → 进入工作台
4. **定时任务**：`POST /scheduled-tasks`（选择项目）→ 列表展示；`PATCH` 启停