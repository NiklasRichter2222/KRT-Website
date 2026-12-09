import os

from fastapi import APIRouter

router = APIRouter(prefix="/images", tags=["images"])


@router.get("/background")
def get_link():
    return os.getenv("DISCORD_LINK", "")


@router.get("/gallery")
def get_yt_links():
    allowed_ids = os.getenv("YT_LINKS", "")
    return [id.strip() for id in allowed_ids.split(",") if id.strip()]
