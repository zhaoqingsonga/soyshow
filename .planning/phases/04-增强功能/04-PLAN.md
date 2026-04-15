# Phase 4: 增强功能

**Status:** Pending (depends on Phase 3)

---

## Wave 1

### Plan 1: 进度条可视化

**Depends on:** Phase 3

**Files:**
- `static/css/custom.css`
- `static/js/app.js`

**Tasks:**
```markdown
1. 进度条组件渲染
   - 6 个圆点 + 连接线
   - 已完成阶段：实心圆点 + 实线
   - 当前阶段：大圆点 + 发光效果
   - 未来阶段：空心圆点 + 虚线

2. 阶段颜色定义：
   - 预试一年: #1565c0 (蓝)
   - 预试二年: #1976d2 (浅蓝)
   - 区试一年: #e65100 (橙)
   - 区试二年: #bf360c (深橙)
   - 生产试验: #6a1b9a (紫)
   - 审定通过: #c62828 (红)

3. 点击进度条：
   - 弹出详情 Modal
```

**Verification:**
- 每行数据显示 6 阶段进度条
- 当前阶段有发光动画
- 点击进度条显示详情
```

---

### Plan 2: 详情弹窗

**Depends on:** Phase 4 Plan 1

**Files:**
- `static/js/app.js`

**Tasks:**
```markdown
1. Modal 内容：
   - 材料名称
   - 当前阶段（带颜色标签）
   - 进入年份
   - 来源
   - 特点
   - 备注
   - 状态（在跑/已淘汰）
   - 创建时间
   - 别名（如果有）

2. 操作按钮：
   - 删除按钮
   - 关闭按钮
```

**Verification:**
- 点击进度条显示详情 Modal
- 显示所有字段
- 可关闭弹窗
```

---

### Plan 3: 别名气泡提示

**Depends on:** Phase 3

**Files:**
- `static/css/custom.css`
- `static/js/app.js`

**Tasks:**
```markdown
1. 别名字段显示
   - 材料名称后显示 ℹ️ 图标
   - hover 时显示气泡提示

2. CSS 实现：
   - .alias-icon 样式
   - .alias-tooltip 气泡样式

3. JS 实现：
   - 事件监听
   - 动态定位
```

**Verification:**
- 别名材料显示 ℹ️ 图标
- hover 显示别名内容
```

---

### Plan 4: 筛选条件联动

**Depends on:** Phase 3

**Files:**
- `static/js/app.js`

**Tasks:**
```markdown
1. 阶段筛选
   - 下拉选择 0-6 (0=全部)
   - 联动刷新表格

2. 年份筛选
   - 动态获取可用年份列表
   - 支持"全部"

3. 搜索框
   - 实时搜索（debounce）
   - 按材料名称模糊匹配

4. 清除筛选按钮
   - 重置所有筛选条件
```

**Verification:**
- 筛选条件正确过滤数据
- 清除后恢复全量显示
```
