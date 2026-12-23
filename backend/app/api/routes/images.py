import os
import uuid
from pathlib import Path
from urllib.parse import quote

from app.auth.helpers import require_user_or_bot
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse

router = APIRouter(prefix="/images", tags=["images"])

DEFAULT_IMAGES_DIR = Path(__file__).resolve().parents[3] / "static" / "images"
ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"}
IMAGE_RESPONSE_HEADERS = {"X-Content-Type-Options": "nosniff"}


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

    return FileResponse(image_path, headers=IMAGE_RESPONSE_HEADERS)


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

    return FileResponse(image_path, headers=IMAGE_RESPONSE_HEADERS)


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
    return FileResponse(image_path, headers=IMAGE_RESPONSE_HEADERS)


MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB
UPLOAD_CHUNK_SIZE = 64 * 1024  # 64 KB


def _detect_image_extension(data: bytes) -> str | None:
    """Validate image magic bytes and return the canonical file extension."""
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if data.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if data.startswith((b"GIF87a", b"GIF89a")):
        return ".gif"
    if len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return ".webp"
    if len(data) >= 12 and data[4:8] == b"ftyp":
        brand = data[8:12]
        if brand in {b"avif", b"avis"} or (
            brand == b"mif1" and b"avif" in data[12:32]
        ):
            return ".avif"
    return None


@router.post("/op", dependencies=[Depends(require_user_or_bot)])
async def add_op_image(file: UploadFile = File(...)):
    """Upload and save a single image file to the events subfolder."""
    buf = bytearray()
    while chunk := await file.read(UPLOAD_CHUNK_SIZE):
        buf.extend(chunk)
        if len(buf) > MAX_FILE_SIZE:
            raise HTTPException(status_code=413, detail="File exceeds 5 MB limit")

    if not buf:
        raise HTTPException(status_code=400, detail="Empty file")

    contents = bytes(buf)
    ext = _detect_image_extension(contents)
    if ext is None or ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Unsupported or invalid image file")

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
    return FileResponse(image_path, headers=IMAGE_RESPONSE_HEADERS)


@router.get("/op", dependencies=[Depends(require_user_or_bot)])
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
