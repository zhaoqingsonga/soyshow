# SoyShow — 大豆育种材料追踪系统

**类型：** Web 应用（CRUD + 业务流程管理）

**核心价值：** 管理大豆育种材料从"预试一年"到"审定通过"的全流程追踪，支持晋级、淘汰、统计和可视化。

**目标用户：** 农业育种研究人员

---

## 现状（从 R/Shiny 迁移）

### 已验证功能
- ✅ 数据库结构设计（materials 表，6阶段晋级路径）
- ✅ 统计卡片逻辑
- ✅ 流程看板交互
- ✅ 晋级/淘汰业务逻辑
- ✅ 筛选和搜索功能

### 需迁移内容
- R/Shiny 后端 → Python/FastAPI
- DT DataTables → 原生 HTML 表格或 DataTables.js
- 现有 SQLite 数据库（data/soyshow.db）直接沿用

---

## Requirements

### Active

- [ ] **P0** 后端 API：FastAPI + SQLAlchemy，RESTful 接口
- [ ] **P0** 数据库模型：复用现有 SQLite 结构
- [ ] **P0** 材料列表查询 API（支持状态筛选）
- [ ] **P0** 材料增删改查 API
- [ ] **P0** 晋级 API（含多去向选择）
- [ ] **P0** 淘汰/恢复 API
- [ ] **P0** 统计 API
- [ ] **P1** 前端单页应用：HTML + TailwindCSS
- [ ] **P1** 三个标签页（📋在跑/❌已淘汰/📊全部）
- [ ] **P1** 流程看板（6阶段卡片横向展示）
- [ ] **P2** 进度条可视化组件
- [ ] **P2** 详情弹窗
- [ ] **P2** 别名气泡提示

### Out of Scope

- 用户认证/权限管理
- 数据导入导出
- 多语言支持

---

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| 使用 FastAPI | 现代 Python Web 框架，自动 OpenAPI 文档 | — Pending |
| 沿用 SQLite | 现有数据库无需迁移 | — Pending |
| TailwindCSS | 快速 UI 开发，无需写 CSS | — Pending |
| 单页应用 | 避免页面刷新，前端路由 | — Pending |

---

## Evolution

本项目从 R/Shiny 迁移到 Python/FastAPI，技术栈完全变更但功能保持一致。

---

*Last updated: 2026-04-16 after initialization*
