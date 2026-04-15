from pydantic import BaseModel
from typing import Optional


class MaterialBase(BaseModel):
    材料名称: str
    当前阶段: int = 1
    进入年份: int
    来源: str = ""
    备注: str = ""
    别名: str = ""
    特点: str = ""


class MaterialCreate(MaterialBase):
    pass


class MaterialUpdate(BaseModel):
    材料名称: Optional[str] = None
    当前阶段: Optional[int] = None
    进入年份: Optional[int] = None
    来源: Optional[str] = None
    备注: Optional[str] = None
    别名: Optional[str] = None
    特点: Optional[str] = None


class MaterialResponse(MaterialBase):
    id: int
    淘汰时间: Optional[int] = None
    创建时间: Optional[str] = None

    class Config:
        from_attributes = True
