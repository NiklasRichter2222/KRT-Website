import os

from fastapi import APIRouter

router = APIRouter(prefix="/config", tags=["config"])


@router.get("/dclink")
def get_link():
    return os.getenv("DISCORD_LINK", "")


@router.get("/ytlinks")
def get_yt_links():
    allowed_ids = os.getenv("YT_LINKS", "")
    return [id.strip() for id in allowed_ids.split(",") if id.strip()]
