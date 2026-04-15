# Phase 1: 基础设施

**Status:** Ready for planning

---

## Wave 1

### Plan 1: 项目结构

**Files:**
- 创建 `main.py`
- 创建 `database.py`
- 创建 `models.py`
- 创建 `routers/__init__.py`
- 创建 `routers/materials.py`
- 创建 `requirements.txt`
- 创建 `start.sh`

**Tasks:**
```markdown
1. 创建项目目录结构：
   - routers/
   - static/css/
   - static/js/
   - templates/

2. 创建 requirements.txt：
   fastapi>=0.100.0
   uvicorn[standard]>=0.23.0
   sqlalchemy>=2.0.0
   pydantic>=2.0.0
   aiosqlite>=0.19.0

3. 创建 database.py：
   - 使用 SQLAlchemy create_engine 连接 SQLite
   - 使用 automap_base 映射现有 materials 表
   - 或创建新的 declarative_base

4. 创建 models.py：
   - Pydantic models: MaterialCreate, MaterialUpdate, MaterialResponse

5. 创建 main.py：
   - FastAPI app
   - 包含 /docs 路由文档
   - 数据库启动时初始化连接
```

**Verification:**
- `python -c "from main import app; print('OK')"` 成功

---

### Plan 2: 数据库连接

**Depends on:** Plan 1

**Files:**
- `database.py`

**Tasks:**
```markdown
1. 复用现有 SQLite 数据库：
   - 数据库路径: data/soyshow.db
   - 表: materials

2. 定义 SQLAlchemy 模型类：
   class Material(Base):
       __tablename__ = 'materials'
       id = Column(Integer, primary_key=True)
       材料名称 = Column(String, unique=True)
       当前阶段 = Column(Integer)
       进入年份 = Column(Integer)
       来源 = Column(String)
       备注 = Column(String)
       别名 = Column(String)
       特点 = Column(String)
       淘汰时间 = Column(Integer, nullable=True)
       创建时间 = Column(String)

3. 创建 get_db() 依赖函数
```

**Verification:**
- `python -c "from database import get_db, Material; db = get_db(); print(db.query(Material).count())"` 返回 9
