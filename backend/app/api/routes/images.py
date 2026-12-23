import os
import uuid
from pathlib import Path
from urllib.parse import quote

from fastapi import APIRouter, File, HTTPException, UploadFile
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


MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB

MIME_TO_EXT = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/avif": ".avif",
}


@router.post("/op")
async def add_op_image(file: UploadFile = File(...)):
    """Upload and save a single image file to the events subfolder."""
    ext = Path(file.filename or "").suffix.lower() or MIME_TO_EXT.get(
        file.content_type or "", ""
    )
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Unsupported image type")

    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File exceeds 5 MB limit")

    events_dir = (_get_images_dir() / "events").resolve()
    events_dir.mkdir(parents=True, exist_ok=True)

    imageid = f"{uuid.uuid4()}{ext}"
    image_path = (events_dir / imageid).resolve()

    if not image_path.is_relative_to(events_dir):
        raise HTTPException(status_code=400, detail="Invalid image path")

    image_path.write_bytes(contents)

    return {"imageid": imageid}


@router.get("/op/{imageid}")
def get_op_image(imageid: str):
    """Serve a single image file from the events subfolder."""
    events_dir = (_get_images_dir() / "events").resolve()
    image_path = (events_dir / imageid).resolve()

    if not image_path.is_relative_to(events_dir):
        raise HTTPException(status_code=400, detail="Invalid image path")
    if not image_path.is_file() or image_path.suffix.lower() not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=404, detail="Image not found")
    return FileResponse(image_path)


@router.get("/op")
def get_op_images() -> list[dict[str, str]]:
    """Return metadata for all uploaded op images in the events subfolder."""
    events_dir = (_get_images_dir() / "events").resolve()
    if not events_dir.is_dir():
        return []

    files = sorted(
        (
            f
            for f in events_dir.iterdir()
            if f.is_file() and f.suffix.lower() in ALLOWED_EXTENSIONS
        ),
        key=lambda f: f.stat().st_mtime,
        reverse=True,
    )
    return [
        {"imageid": f.name, "url": f"/api/images/op/{quote(f.name)}"}
        for f in files
    ]
