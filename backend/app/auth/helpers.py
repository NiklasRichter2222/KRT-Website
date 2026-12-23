import os
import secrets
from datetime import UTC, datetime, timedelta
from pathlib import Path

import jwt
from app.models import DiscordUser
from dotenv import load_dotenv
from fastapi import Depends, HTTPException, Request, Security, status
from fastapi.security import APIKeyHeader, HTTPAuthorizationCredentials, HTTPBearer
from jwt.exceptions import InvalidTokenError

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

# JWT / Session configuration
SECRET_KEY = os.getenv("SECRET_KEY", "")
if len(SECRET_KEY) < 32:
    raise RuntimeError(
        "SECRET_KEY must be set in environment or backend/.env and be at least 32 characters"
    )
ALGORITHM = "HS256"
SESSION_EXPIRE_MINUTES = int(os.getenv("SESSION_EXPIRE_MINUTES", str(60 * 24)))
SESSION_COOKIE_NAME = "krt_session"
OAUTH_STATE_COOKIE_NAME = "krt_oauth_state"
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false").strip().lower() in {
    "1",
    "true",
    "yes",
}

# Discord OAuth2 configuration
DISCORD_CLIENT_ID = os.getenv("DISCORD_CLIENT_ID", "").strip()
DISCORD_CLIENT_SECRET = os.getenv("DISCORD_CLIENT_SECRET", "").strip()
DISCORD_REDIRECT_URI = os.getenv(
    "DISCORD_REDIRECT_URI", "http://localhost:8000/api/auth/discord/callback"
).strip()
ALLOWED_DISCORD_IDS: set[str] = {
    uid.strip()
    for uid in os.getenv("ALLOWED_DISCORD_IDS", "").split(",")
    if uid.strip()
}

# Static bot API key & frontend URL
BOT_API_KEY = os.getenv("BOT_API_KEY", "").strip()
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173").strip()

# FastAPI security schemes (also wired into OpenAPI/Swagger)
api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)
bearer_scheme = HTTPBearer(auto_error=False)


def is_allowed_discord_id(discord_id: str) -> bool:
    """Check whether a Discord user ID is in the .env allowlist."""
    return discord_id in ALLOWED_DISCORD_IDS


def create_session_token(
    user: DiscordUser, expires_delta: timedelta | None = None
) -> str:
    """Create a signed JWT session token for an authenticated Discord user."""
    now = datetime.now(UTC)
    expire = now + (expires_delta or timedelta(minutes=SESSION_EXPIRE_MINUTES))
    payload = {
        "sub": user.id,
        "username": user.username,
        "global_name": user.global_name,
        "avatar": user.avatar,
        "iat": now,
        "exp": expire,
        "type": "session",
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def _decode_session_token(token: str) -> DiscordUser:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
            options={"require": ["exp", "sub"]},
        )
        if payload.get("type") != "session":
            raise credentials_exception
        discord_id = str(payload.get("sub", ""))
        if not discord_id:
            raise credentials_exception
    except InvalidTokenError:
        raise credentials_exception

    if not is_allowed_discord_id(discord_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User is not allowed",
        )

    return DiscordUser(
        id=discord_id,
        username=payload.get("username", ""),
        global_name=payload.get("global_name"),
        avatar=payload.get("avatar"),
    )


PLACEHOLDER_BOT_KEYS = {"replace-with-a-random-bot-api-key"}


def _is_valid_bot_key(api_key: str | None) -> bool:
    if not BOT_API_KEY or not api_key or BOT_API_KEY in PLACEHOLDER_BOT_KEYS:
        return False
    return secrets.compare_digest(api_key, BOT_API_KEY)


async def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Security(bearer_scheme),
) -> DiscordUser:
    """Authenticate a Discord user via HttpOnly session cookie or Bearer JWT."""
    token = request.cookies.get(SESSION_COOKIE_NAME)
    if not token and credentials is not None:
        token = credentials.credentials
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return _decode_session_token(token)


async def require_bot(
    api_key: str | None = Security(api_key_header),
) -> str:
    """Authenticate an external bot via static X-API-Key header."""
    if not _is_valid_bot_key(api_key):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing bot API key",
        )
    return "bot"


async def require_user_or_bot(
    request: Request,
    api_key: str | None = Security(api_key_header),
    credentials: HTTPAuthorizationCredentials | None = Security(bearer_scheme),
) -> DiscordUser | str:
    """Allow either a valid bot API key or an authenticated allowlisted Discord user."""
    if _is_valid_bot_key(api_key):
        return "bot"
    return await get_current_user(request, credentials)
