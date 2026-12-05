from pydantic import BaseModel


class DiscordUser(BaseModel):
    id: str
    username: str
    global_name: str | None = None
    avatar: str | None = None
