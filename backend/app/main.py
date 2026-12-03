# from contextlib import asynccontextmanager

# from fastapi import FastAPI
# from fastapi.middleware.cors import CORSMiddleware

# from app.core.config import settings
# from app.db.mongodb import close_mongo_connection, connect_to_mongo
# from app.routers import auth, dashboard, foods, goals, health, summary


# @asynccontextmanager
# async def lifespan(app: FastAPI):
#     await connect_to_mongo()
#     yield
#     await close_mongo_connection()


# app = FastAPI(title=settings.PROJECT_NAME, version="1.0.0", lifespan=lifespan)

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=[settings.FRONTEND_URL],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# app.include_router(health.router, prefix="/api/v1")
# app.include_router(auth.router, prefix="/api/v1")
# app.include_router(foods.router, prefix="/api/v1")
# app.include_router(goals.router, prefix="/api/v1")
# app.include_router(summary.router, prefix="/api/v1")
# app.include_router(dashboard.router, prefix="/api/v1")


# @app.get("/")
# async def root():
#     return {"message": "Food & Calorie Journal API is running"}
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.db.mongodb import close_mongo_connection, connect_to_mongo
from app.routers import ai, auth, dashboard, foods, goals, health, summary
from app.routers import weight, water, streak
@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_to_mongo()
    yield
    await close_mongo_connection()


app = FastAPI(title=settings.PROJECT_NAME, version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api/v1")
app.include_router(auth.router, prefix="/api/v1")
app.include_router(foods.router, prefix="/api/v1")
app.include_router(goals.router, prefix="/api/v1")
app.include_router(summary.router, prefix="/api/v1")
app.include_router(dashboard.router, prefix="/api/v1")
app.include_router(ai.router, prefix="/api/v1")
app.include_router(weight.router, prefix="/api/v1")
app.include_router(water.router, prefix="/api/v1")
app.include_router(streak.router, prefix="/api/v1")

@app.get("/")
async def root():
    return {"message": "Food & Calorie Journal API is running"}