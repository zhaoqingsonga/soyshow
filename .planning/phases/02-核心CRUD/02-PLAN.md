# Phase 2: 核心 CRUD

**Status:** Pending (depends on Phase 1)

---

## Wave 1 (可并行)

### Plan 1: 列表和详情 API

**Depends on:** Phase 1

**Files:**
- `routers/materials.py`

**Tasks:**
```markdown
1. GET /api/materials
   - 查询所有材料
   - 支持参数: status (running/eliminated/all), stage, year, search
   - 返回材料列表

2. GET /api/materials/{id}
   - 根据 ID 获取单条材料
   - 不存在返回 404

3. 定义响应模型：
   - MaterialResponse: 所有字段
   - MaterialsListResponse: count + items
```

**Verification:**
- `curl http://localhost:3535/api/materials` 返回 9 条数据
- `curl http://localhost:3535/api/materials/1` 返回单条数据
```

---

### Plan 2: 创建、更新、删除 API

**Depends on:** Phase 1

**Files:**
- `routers/materials.py`

**Tasks:**
```markdown
1. POST /api/materials
   - body: MaterialCreate
   - 验证材料名称唯一
   - 返回创建的记录

2. PUT /api/materials/{id}
   - body: MaterialUpdate
   - 部分更新
   - 返回更新后的记录

3. DELETE /api/materials/{id}
   - 物理删除
   - 返回成功状态
```

**Verification:**
- `curl -X POST http://localhost:3535/api/materials -d '{"材料名称":"测试","当前阶段":1,"进入年份":2024}'` 成功创建
- `curl -X DELETE http://localhost:3535/api/materials/10` 成功删除
```

---

### Plan 3: 晋级、淘汰、恢复 API

**Depends on:** Phase 1

**Files:**
- `routers/materials.py`
- `services/material_service.py` (可选)

**Tasks:**
```markdown
1. POST /api/materials/{id}/promote
   - body: { target_stage: int }
   - 检查当前阶段可晋级路径 (PROMOTION_PATHS)
   - 更新当前阶段
   - 返回更新后的记录

2. POST /api/materials/{id}/eliminate
   - 设置淘汰时间为当前年份
   - 不删除数据

3. POST /api/materials/{id}/restore
   - 清除淘汰时间 (设为 NULL)
```

**PROMOTION_PATHS 定义：**
- 1 → [2, 3] (预试一年 → 预试二年 或 区试一年)
- 2 → [3] (预试二年 → 区试一年)
- 3 → [4, 5] (区试一年 → 区试二年 或 生产试验)
- 4 → [5] (区试二年 → 生产试验)
- 5 → [6] (生产试验 → 审定通过)
- 6 → [] (审定通过 → 无)

**Verification:**
- `curl -X POST http://localhost:3535/api/materials/1/promote -d '{"target_stage":2}'` 晋级成功
```

---

### Plan 4: 统计和阶段定义 API

**Depends on:** Phase 1

**Files:**
- `routers/materials.py`

**Tasks:**
```markdown
1. GET /api/stats
   - 返回各阶段数量统计
   - 返回格式: { total, s1, s2, s3, s4, s5, s6, eliminated }

2. GET /api/stages
   - 返回阶段定义
   - 返回格式: [{id: 1, name: "预试一年"}, ...]
```

**Verification:**
- `curl http://localhost:3535/api/stats` 返回统计数据
- `curl http://localhost:3535/api/stages` 返回阶段列表
```
