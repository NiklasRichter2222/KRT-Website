import errno
import json
import os
import tempfile
import threading
import uuid
from pathlib import Path

from app.auth.helpers import require_user_or_bot
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field, field_validator

router = APIRouter(prefix="/events", tags=["events"])

EVENTS_FILE = Path(__file__).resolve().parents[3] / "events.json"
_events_lock = threading.Lock()


def _validate_imageid(value: str | None) -> str | None:
    if value is None or value == "":
        return value
    if "/" in value or "\\" in value or ".." in value:
        raise ValueError("Invalid imageid")
    return value


class EventCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str = Field(
        default_factory=lambda: str(uuid.uuid4()), min_length=1, max_length=128
    )
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(default="", max_length=5000)
    start: str = Field(min_length=1, max_length=64)
    end: str | None = Field(default=None, max_length=64)
    color: str = Field(default="#228be6", max_length=64)
    imageid: str | None = Field(default=None, max_length=255)
    hideFromUpcoming: bool = False

    @field_validator("imageid")
    @classmethod
    def check_imageid(cls, value: str | None) -> str | None:
        return _validate_imageid(value)


class EventUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str | None = Field(default=None, min_length=1, max_length=128)
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=5000)
    start: str | None = Field(default=None, min_length=1, max_length=64)
    end: str | None = Field(default=None, max_length=64)
    color: str | None = Field(default=None, max_length=64)
    imageid: str | None = Field(default=None, max_length=255)
    hideFromUpcoming: bool | None = None

    @field_validator("imageid")
    @classmethod
    def check_imageid(cls, value: str | None) -> str | None:
        return _validate_imageid(value)


# ------------------------------------------
def load_events() -> list[dict]:
    try:
        with open(EVENTS_FILE, "r", encoding="utf-8") as file:
            data = json.load(file)
            return data if isinstance(data, list) else []
    except (FileNotFoundError, json.JSONDecodeError):
        return []


def _save_events(data: list[dict]) -> None:
    tmp_path: str | None = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            dir=EVENTS_FILE.parent,
            delete=False,
            encoding="utf-8",
        ) as tmp_file:
            json.dump(data, tmp_file)
            tmp_file.flush()
            os.fsync(tmp_file.fileno())
            tmp_path = tmp_file.name
        os.replace(tmp_path, EVENTS_FILE)
        tmp_path = None
    except OSError as exc:
        # Fallback for single-file Docker bind mounts where rename returns EBUSY/EXDEV
        if exc.errno in (errno.EBUSY, errno.EXDEV):
            with open(EVENTS_FILE, "w", encoding="utf-8") as file:
                json.dump(data, file)
                file.flush()
                os.fsync(file.fileno())
        else:
            raise
    finally:
        if tmp_path is not None and os.path.exists(tmp_path):
            os.unlink(tmp_path)


@router.get("/")
def get_events():
    """
    Returns all events.
    """
    with _events_lock:
        return load_events()


# ------------------------------------------
def modify_event(id: str, event_data: dict):
    with _events_lock:
        data = load_events()
        updated = False
        safe_updates = {k: v for k, v in event_data.items() if k != "id"}
        for event in data:
            if event.get("id") == id:
                event.update(safe_updates)
                updated = True
        if not updated:
            return None
        _save_events(data)
        return data


@router.put("/", dependencies=[Depends(require_user_or_bot)])
def update_event(id: str, event_data: EventUpdate):
    """
    Updates an event.
    """
    events = modify_event(id, event_data.model_dump(exclude_unset=True))
    if events is None:
        raise HTTPException(status_code=404, detail="Event not found")
    return events


# ------------------------------------------
def add_events(event_data: dict):
    with _events_lock:
        data = load_events()
        if any(event.get("id") == event_data.get("id") for event in data):
            raise HTTPException(status_code=409, detail="Event with this ID already exists")
        data.append(event_data)
        _save_events(data)
        return data


@router.post("/", dependencies=[Depends(require_user_or_bot)])
def add_event(event_data: EventCreate):
    """
    Adds a new event.
    """
    return add_events(event_data.model_dump(exclude_none=True))


# ------------------------------------------
def delete_events(id: str):
    with _events_lock:
        data = load_events()
        new_data = [event for event in data if event.get("id") != id]
        if len(new_data) == len(data):
            return None
        _save_events(new_data)
        return new_data


@router.delete("/", dependencies=[Depends(require_user_or_bot)])
def delete_event(id: str):
    """
    Deletes an event.
    """
    events = delete_events(id)
    if events is None:
        raise HTTPException(status_code=404, detail="Event not found")
    return events
