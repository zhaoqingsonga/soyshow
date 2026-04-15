from sqlalchemy import create_engine, Column, Integer, String
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

DATABASE_URL = "sqlite:///./data/soyshow.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Material(Base):
    __tablename__ = "materials"

    id = Column(Integer, primary_key=True, index=True)
    材料名称 = Column(String, unique=True, nullable=False)
    当前阶段 = Column(Integer, default=1)
    进入年份 = Column(Integer, nullable=False)
    来源 = Column(String, default="")
    备注 = Column(String, default="")
    别名 = Column(String, default="")
    特点 = Column(String, default="")
    淘汰时间 = Column(Integer, nullable=True)
    创建时间 = Column(String, default="")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
