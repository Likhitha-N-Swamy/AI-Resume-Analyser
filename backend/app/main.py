from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import auth
from app.routers import health_router, jobs_router, resumes_router
from app.utils.mongodb import close_mongo_connection, connect_to_mongo, ensure_indexes


def create_app() -> FastAPI:
    app = FastAPI(title=settings.app_name, version="1.0.0")

    # ✅ FIXED CORS
    app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # 🔥 TEMP FIX (allow everything)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

    app.include_router(auth.router)
    app.include_router(health_router, prefix=settings.api_prefix, tags=["health"])
    app.include_router(resumes_router, prefix=settings.api_prefix, tags=["resumes"])
    app.include_router(jobs_router, prefix=settings.api_prefix, tags=["jobs"])

    @app.on_event("startup")
    async def _startup():
        connect_to_mongo()
        await ensure_indexes()

    @app.on_event("shutdown")
    async def _shutdown():
        close_mongo_connection()

    return app


app = create_app()