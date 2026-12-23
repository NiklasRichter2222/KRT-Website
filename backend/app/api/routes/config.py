import os
from urllib.parse import urlparse

from fastapi import APIRouter

router = APIRouter(prefix="/config", tags=["config"])

ALLOWED_YT_HOSTS = {
    "www.youtube.com",
    "youtube.com",
    "www.youtube-nocookie.com",
}


def _is_valid_https_url(url: str) -> bool:
    parsed = urlparse(url)
    return parsed.scheme == "https" and bool(parsed.netloc)


def _is_valid_yt_embed_url(url: str) -> bool:
    parsed = urlparse(url)
    return (
        parsed.scheme == "https"
        and parsed.hostname in ALLOWED_YT_HOSTS
        and parsed.path.startswith("/embed/")
    )


@router.get("/dclink")
def get_link():
    link = os.getenv("DISCORD_LINK", "").strip()
    return link if _is_valid_https_url(link) else ""


@router.get("/ytlinks")
def get_yt_links():
    raw_links = os.getenv("YT_LINKS", "")
    return [
        link.strip()
        for link in raw_links.split(",")
        if link.strip() and _is_valid_yt_embed_url(link.strip())
    ]
