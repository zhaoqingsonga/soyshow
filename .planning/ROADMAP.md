# SoyShow Roadmap

## Project: SoyShow Python Migration

---

## Phase 1: 基础设施

**Goal:** 搭建 FastAPI 项目框架，连接现有 SQLite 数据库，定义数据模型。

### Scope
- 项目目录结构
- FastAPI 应用入口
- SQLAlchemy 模型定义
- 数据库连接（沿用 data/soyshow.db）
- API 路由基础结构
- requirements.txt

### Deliverables
- `main.py` — FastAPI 应用入口
- `database.py` — SQLAlchemy 连接和模型
- `models.py` — Pydantic 请求/响应模型
- `routers/materials.py` — 基础路由
- `requirements.txt` — 依赖
- `start.sh` — 启动脚本

**Depends on:** None

---

## Phase 2: 核心 CRUD

**Goal:** 实现材料管理的完整 RESTful API。

### Scope
- GET /api/materials — 列表查询（支持 status、stage、year、search 筛选）
- GET /api/materials/{id} — 单条查询
- POST /api/materials — 创建
- PUT /api/materials/{id} — 更新
- DELETE /api/materials/{id} — 删除
- POST /api/materials/{id}/promote — 晋级
- POST /api/materials/{id}/eliminate — 淘汰
- POST /api/materials/{id}/restore — 恢复
- GET /api/stats — 统计数据
- GET /api/stages — 阶段定义

### Deliverables
- 完整 CRUD API
- 晋级逻辑（检查 PROMOTION_PATHS）
- 淘汰/恢复逻辑（标记淘汰时间）
- 统计查询

**Depends on:** Phase 1

---

## Phase 3: 前端页面

**Goal:** 实现前端单页应用，渲染数据表格和流程看板。

### Scope
- `templates/index.html` — 主页面
- `static/css/custom.css` — 自定义样式
- `static/js/app.js` — 前端交互逻辑
- 统计卡片展示
- 流程看板（6阶段卡片）
- 三个标签页（📋在跑/❌已淘汰/📊全部）
- 材料表格（支持操作按钮）
- 添加记录表单

### Deliverables
- 完整单页应用
- 表格渲染（DataTables.js）
- 看板交互（点击卡片弹窗）
- 表单提交

**Depends on:** Phase 2

---

## Phase 4: 增强功能

**Goal:** 完善进度条可视化、详情弹窗、别名提示等细节。

### Scope
- 进度条组件（6阶段可视化）
- 详情弹窗（点击进度条查看详情）
- 别名气泡提示
- 筛选条件联动
- UI 细节优化

### Deliverables
- 进度条组件
- 详情弹窗
- 别名图标 hover 效果
- 响应式布局优化

**Depends on:** Phase 3

---

## Execution Order

| Phase | Name | Status |
|-------|------|--------|
| Phase 1 | 基础设施 | ✅ Completed |
| Phase 2 | 核心 CRUD | ✅ Completed |
| Phase 3 | 前端页面 | ✅ Completed |
| Phase 4 | 增强功能 | Pending |

---

*Last updated: 2026-04-16 after roadmap creation*
