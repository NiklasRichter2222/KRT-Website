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
    events = load_events()
    if not events:
        raise HTTPException(status_code=404, detail="No events found")
    return events


# ------------------------------------------
def modify_event(id, event_data):
    try:
        with open("events.json", "r") as file:
            data = json.load(file)
            for event in data:
                if event["id"] == id:
                    event.update(event_data)
        with open("events.json", "w") as file:
            json.dump(data, file)
        return data
    except (FileNotFoundError, json.JSONDecodeError):
        return []


@router.put("/", dependencies=[Depends(require_user_or_bot)])
def update_event(id: str, event_data: dict):
    """
    Updates an event.
    """
    events = load_events(id, event_data)
    if not events:
        raise HTTPException(status_code=404, detail="No events found")
    return events


# ------------------------------------------
def add_events(event_data: dict):
    try:
        with open("events.json", "r") as file:
            data = json.load(file)
        data.append(event_data)
        with open("events.json", "w") as file:
            json.dump(data, file)
        return data
    except (FileNotFoundError, json.JSONDecodeError):
        return []


@router.post("/", dependencies=[Depends(require_user_or_bot)])
def add_event(event_data: dict):
    """
    Adds a new event.
    """
    events = load_events(event_data)
    if not events:
        raise HTTPException(status_code=404, detail="No events found")
    return events


# ------------------------------------------
def delete_events(id):
    try:
        with open("events.json", "r") as file:
            data = json.load(file)
            for event in data:
                if event["id"] == id:
                    data.remove(event)
        with open("events.json", "w") as file:
            json.dump(data, file)
        return data
    except (FileNotFoundError, json.JSONDecodeError):
        return []


@router.delete("/", dependencies=[Depends(require_user_or_bot)])
def delete_event(id: int):
    """
    Deletes an event.
    """
    events = load_events(IndexError)
    if not events:
        raise HTTPException(status_code=404, detail="No events found")
    return events
