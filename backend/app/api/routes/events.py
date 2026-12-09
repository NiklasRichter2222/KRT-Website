import json

from app.auth.helpers import require_user_or_bot
from fastapi import APIRouter, Depends, HTTPException

router = APIRouter(prefix="/events", tags=["events"])


# ------------------------------------------
def load_events():
    try:
        with open("events.json", "r") as file:
            return json.load(file)
    except (FileNotFoundError, json.JSONDecodeError):
        return []


@router.get("/")
def get_events():
    """
    Returns all events.
    """
    return load_events()


# ------------------------------------------
def modify_event(id: str, event_data: dict):
    data = load_events()
    updated = False
    for event in data:
        if event.get("id") == id:
            event.update(event_data)
            updated = True
    if not updated:
        return None
    with open("events.json", "w") as file:
        json.dump(data, file)
    return data


@router.put("/", dependencies=[Depends(require_user_or_bot)])
def update_event(id: str, event_data: dict):
    """
    Updates an event.
    """
    events = modify_event(id, event_data)
    if events is None:
        raise HTTPException(status_code=404, detail="Event not found")
    return events


# ------------------------------------------
def add_events(event_data: dict):
    data = load_events()
    data.append(event_data)
    with open("events.json", "w") as file:
        json.dump(data, file)
    return data


@router.post("/", dependencies=[Depends(require_user_or_bot)])
def add_event(event_data: dict):
    """
    Adds a new event.
    """
    return add_events(event_data)


# ------------------------------------------
def delete_events(id: str):
    data = load_events()
    new_data = [event for event in data if event.get("id") != id]
    if len(new_data) == len(data):
        return None
    with open("events.json", "w") as file:
        json.dump(new_data, file)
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
