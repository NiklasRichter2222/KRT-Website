from app.auth.auth import router as users_router
from fastapi import APIRouter

auth_router = APIRouter(tags=["auth"])

auth_router.include_router(users_router)
