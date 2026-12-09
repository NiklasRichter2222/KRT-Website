from app.api.routes.bot import router as bot_router
from app.api.routes.config import router as config_router
from app.api.routes.events import router as events_router
from app.api.routes.health import router as health_router
from app.api.routes.images import router as images_router
from fastapi import APIRouter

api_router = APIRouter()

api_router.include_router(health_router)
api_router.include_router(events_router)
api_router.include_router(config_router)
api_router.include_router(bot_router)
api_router.include_router(images_router)
