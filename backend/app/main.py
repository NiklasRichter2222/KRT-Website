import os

from app.api.router import api_router
from app.auth.helpers import FRONTEND_URL
from app.auth.router import auth_router
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

ENABLE_DOCS = os.getenv("ENABLE_DOCS", "false").strip().lower() in {
    "1",
    "true",
    "yes",
}

app = FastAPI(
    title="KRT Backend API",
    description="Backend service mounted under /api",
    version="0.1.0",
    docs_url="/docs" if ENABLE_DOCS else None,
    redoc_url="/redoc" if ENABLE_DOCS else None,
    openapi_url="/openapi.json" if ENABLE_DOCS else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-API-Key"],
)

app.include_router(api_router, prefix="/api")
app.include_router(auth_router, prefix="/api/auth")
