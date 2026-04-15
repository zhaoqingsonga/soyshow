# Phase 3: 前端页面

**Status:** Pending (depends on Phase 2)

---

## Wave 1

### Plan 1: HTML 模板和静态资源

**Depends on:** Phase 2

**Files:**
- `templates/index.html`
- `static/css/custom.css`
- `static/js/app.js`

**Tasks:**
```markdown
1. templates/index.html
   - 使用 TailwindCSS CDN
   - 引入 DataTables CSS/JS
   - 引入 custom.css
   - 引入 app.js
   - 包含 8 个统计卡片容器
   - 包含流程看板容器
   - 包含 3 个标签页容器
   - 包含添加记录表单

2. static/css/custom.css
   - 阶段颜色变量
   - 卡片样式
   - 表格样式
   - 弹窗样式

3. static/js/app.js
   - API 调用函数
   - 渲染函数
   - 事件处理
```

**Verification:**
- 访问 http://localhost:3535 显示页面框架
```

---

### Plan 2: 统计卡片和流程看板

**Depends on:** Phase 3 Plan 1

**Files:**
- `static/js/app.js`

**Tasks:**
```markdown
1. 统计卡片渲染
   - GET /api/stats 获取数据
   - 渲染 8 个卡片：总计、6个阶段、已淘汰
   - 卡片带渐变背景色

2. 流程看板渲染
   - 6 个阶段卡片横向排列
   - 卡片显示阶段名称 + 数量
   - 卡片带箭头连接
   - 点击卡片触发弹窗
```

**Verification:**
- 页面加载后显示统计数字
- 流程看板显示 6 个阶段卡片
```

---

### Plan 3: 标签页和材料表格

**Depends on:** Phase 3 Plan 1

**Files:**
- `static/js/app.js`

**Tasks:**
```markdown
1. 三个标签页切换
   - 📋 在跑材料 (status=running)
   - ❌ 已淘汰材料 (status=eliminated)
   - 📊 全部材料 (status=all)

2. 表格列定义：
   - 材料名称（含别名图标）
   - 阶段（彩色标签）
   - 进入年份
   - 来源
   - 备注
   - 特点
   - 进度条
   - 操作（晋级/淘汰/删除按钮）

3. DataTables 配置：
   - 分页 (pageLength: 20)
   - 搜索
   - 排序
```

**Verification:**
- 点击标签页切换数据
- 表格显示正确数据
- 支持搜索和分页
```

---

### Plan 4: 添加记录表单

**Depends on:** Phase 3 Plan 1

**Files:**
- `static/js/app.js`

**Tasks:**
```markdown
1. 表单字段：
   - 材料名称* (必填，唯一性校验)
   - 进入阶段 (下拉选择 1-6)
   - 进入年份 (数字输入)
   - 来源 (文本)
   - 别名 (文本)
   - 特点 (文本)
   - 备注 (文本)

2. 提交逻辑：
   - POST /api/materials
   - 成功提示
   - 刷新列表
   - 清空表单

3. 验证：
   - 材料名称不能为空
   - 显示错误提示
```

**Verification:**
- 填写表单提交成功
- 错误时显示提示
- 提交后表格刷新
```
