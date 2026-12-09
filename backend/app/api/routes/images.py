import os
from pathlib import Path
from urllib.parse import quote

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

router = APIRouter(prefix="/images", tags=["images"])

DEFAULT_IMAGES_DIR = Path(__file__).resolve().parents[3] / "static" / "images"
ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"}


def _get_images_dir() -> Path:
    return Path(os.getenv("IMAGES_DIR", str(DEFAULT_IMAGES_DIR))).resolve()


@router.get("/background")
def get_background():
    """Serve the configured background image file from the images directory."""
    background = (
        os.getenv("BACKGROUND_IMAGE", "background.jpg").strip() or "background.jpg"
    )
    images_dir = _get_images_dir()
    image_path = (images_dir / background).resolve()

    if not image_path.is_relative_to(images_dir):
        raise HTTPException(status_code=400, detail="Invalid background image path")
    if not image_path.is_file():
        raise HTTPException(status_code=404, detail="Background image not found")

    return FileResponse(image_path)


@router.get("/logo")
def get_logo():
    """Serve the configured logo image file from the images directory."""
    logo = os.getenv("LOGO_IMAGE", "logo.png").strip() or "logo.png"
    images_dir = _get_images_dir()
    image_path = (images_dir / logo).resolve()

    if not image_path.is_relative_to(images_dir):
        raise HTTPException(status_code=400, detail="Invalid logo image path")
    if not image_path.is_file():
        raise HTTPException(status_code=404, detail="Logo image not found")

    return FileResponse(image_path)


@router.get("/gallery")
def list_gallery_images() -> list[str]:
    """Return URLs for all images in the gallery subfolder."""
    gallery_dir = (_get_images_dir() / "gallery").resolve()
    if not gallery_dir.is_dir():
        return []

    files = sorted(
        f.name
        for f in gallery_dir.iterdir()
        if f.is_file() and f.suffix.lower() in ALLOWED_EXTENSIONS
    )
    return [f"/api/images/gallery/{quote(name)}" for name in files]


@router.get("/gallery/{filename}")
def get_gallery_image(filename: str):
    """Serve a single image file from the gallery subfolder."""
    gallery_dir = (_get_images_dir() / "gallery").resolve()
    image_path = (gallery_dir / filename).resolve()

    if not image_path.is_relative_to(gallery_dir):
        raise HTTPException(status_code=400, detail="Invalid gallery image path")
    if not image_path.is_file() or image_path.suffix.lower() not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=404, detail="Gallery image not found")
    return FileResponse(image_path)
