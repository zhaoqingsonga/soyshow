from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse

from database import engine, Base
from routers import materials

app = FastAPI(title="SoyShow - 大豆育种材料追踪系统")

# 注册路由
app.include_router(materials.router, prefix="/api", tags=["materials"])


@app.get("/", response_class=HTMLResponse)
async def root():
    with open("templates/index.html", "r", encoding="utf-8") as f:
        return f.read()


# 挂载静态文件
app.mount("/static", StaticFiles(directory="static"), name="static")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3535)
