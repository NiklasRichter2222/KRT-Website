from app.auth.helpers import require_bot
from fastapi import APIRouter, Depends

router = APIRouter(prefix="/bot", tags=["bot"], dependencies=[Depends(require_bot)])


@router.get("/health")
def health_check():
    return {"status": "ok"}
