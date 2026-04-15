from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from database import get_db, Material
from models import MaterialCreate, MaterialUpdate, MaterialResponse

router = APIRouter()

# 阶段定义
STAGES = {
    1: "预试一年",
    2: "预试二年",
    3: "区试一年",
    4: "区试二年",
    5: "生产试验",
    6: "审定通过"
}

# 晋级路径
PROMOTION_PATHS = {
    1: [2, 3],
    2: [3],
    3: [4, 5],
    4: [5],
    5: [6],
    6: []
}


@router.get("/materials", response_model=List[MaterialResponse])
def get_materials(
    status: str = "all",
    stage: Optional[int] = None,
    year: Optional[int] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Material)

    if status == "running":
        query = query.filter(Material.淘汰时间.is_(None))
    elif status == "eliminated":
        query = query.filter(Material.淘汰时间.isnot(None))

    if stage:
        query = query.filter(Material.当前阶段 == stage)
    if year:
        query = query.filter(Material.进入年份 == year)
    if search:
        query = query.filter(Material.材料名称.contains(search))

    return query.all()


@router.get("/materials/{material_id}", response_model=MaterialResponse)
def get_material(material_id: int, db: Session = Depends(get_db)):
    material = db.query(Material).filter(Material.id == material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="材料不存在")
    return material


@router.post("/materials", response_model=MaterialResponse)
def create_material(material: MaterialCreate, db: Session = Depends(get_db)):
    existing = db.query(Material).filter(Material.材料名称 == material.材料名称).first()
    if existing:
        raise HTTPException(status_code=400, detail="材料名称已存在")

    db_material = Material(**material.model_dump())
    db.add(db_material)
    db.commit()
    db.refresh(db_material)
    return db_material


@router.put("/materials/{material_id}", response_model=MaterialResponse)
def update_material(material_id: int, material: MaterialUpdate, db: Session = Depends(get_db)):
    db_material = db.query(Material).filter(Material.id == material_id).first()
    if not db_material:
        raise HTTPException(status_code=404, detail="材料不存在")

    update_data = material.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_material, key, value)

    db.commit()
    db.refresh(db_material)
    return db_material


@router.delete("/materials/{material_id}")
def delete_material(material_id: int, db: Session = Depends(get_db)):
    db_material = db.query(Material).filter(Material.id == material_id).first()
    if not db_material:
        raise HTTPException(status_code=404, detail="材料不存在")

    db.delete(db_material)
    db.commit()
    return {"message": "删除成功"}


@router.post("/materials/{material_id}/promote")
def promote_material(material_id: int, target_stage: int, db: Session = Depends(get_db)):
    db_material = db.query(Material).filter(Material.id == material_id).first()
    if not db_material:
        raise HTTPException(status_code=404, detail="材料不存在")

    current_stage = db_material.当前阶段
    allowed_paths = PROMOTION_PATHS.get(current_stage, [])

    if target_stage not in allowed_paths:
        raise HTTPException(status_code=400, detail="无效的晋级路径")

    db_material.当前阶段 = target_stage
    db.commit()
    return {"message": f"晋级成功：{STAGES[current_stage]} → {STAGES[target_stage]}"}


@router.post("/materials/{material_id}/eliminate")
def eliminate_material(material_id: int, db: Session = Depends(get_db)):
    db_material = db.query(Material).filter(Material.id == material_id).first()
    if not db_material:
        raise HTTPException(status_code=404, detail="材料不存在")

    current_year = int(datetime.now().year)
    db_material.淘汰时间 = current_year
    db.commit()
    return {"message": "已标记淘汰"}


@router.post("/materials/{material_id}/restore")
def restore_material(material_id: int, db: Session = Depends(get_db)):
    db_material = db.query(Material).filter(Material.id == material_id).first()
    if not db_material:
        raise HTTPException(status_code=404, detail="材料不存在")

    db_material.淘汰时间 = None
    db.commit()
    return {"message": "已恢复为在跑状态"}


@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    total = db.query(Material).count()
    eliminated = db.query(Material).filter(Material.淘汰时间.isnot(None)).count()

    stage_counts = {}
    for stage in range(1, 7):
        count = db.query(Material).filter(
            Material.当前阶段 == stage,
            Material.淘汰时间.is_(None)
        ).count()
        stage_counts[f"s{stage}"] = count

    return {
        "total": total,
        "eliminated": eliminated,
        **stage_counts
    }


@router.get("/stages")
def get_stages():
    return [{"id": k, "name": v} for k, v in STAGES.items()]
