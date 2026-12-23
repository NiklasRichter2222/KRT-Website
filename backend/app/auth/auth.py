import secrets
from urllib.parse import urlencode

import httpx
from app.auth import helpers
from app.auth.helpers import (
    OAUTH_STATE_COOKIE_NAME,
    SESSION_COOKIE_NAME,
    create_session_token,
    get_current_user,
    is_allowed_discord_id,
)
from app.models import DiscordUser
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.responses import JSONResponse, RedirectResponse

router = APIRouter()

DISCORD_AUTHORIZE_URL = "https://discord.com/oauth2/authorize"
DISCORD_TOKEN_URL = "https://discord.com/api/oauth2/token"
DISCORD_USER_URL = "https://discord.com/api/users/@me"


@router.get("/discord/login")
async def discord_login():
    """Redirect the user to Discord's OAuth2 authorization page."""
    if not helpers.DISCORD_CLIENT_ID or not helpers.DISCORD_CLIENT_SECRET:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Discord OAuth is not configured",
        )

    state = secrets.token_urlsafe(32)
    params = urlencode(
        {
            "client_id": helpers.DISCORD_CLIENT_ID,
            "redirect_uri": helpers.DISCORD_REDIRECT_URI,
            "response_type": "code",
            "scope": "identify",
            "state": state,
        }
    )
    response = RedirectResponse(url=f"{DISCORD_AUTHORIZE_URL}?{params}")
    response.set_cookie(
        key=OAUTH_STATE_COOKIE_NAME,
        value=state,
        httponly=True,
        secure=helpers.COOKIE_SECURE,
        samesite="lax",
        max_age=600,
    )
    return response


def _delete_cookie(response: Response, key: str) -> None:
    response.delete_cookie(
        key=key,
        path="/",
        httponly=True,
        secure=helpers.COOKIE_SECURE,
        samesite="lax",
    )


def _oauth_error_response(status_code: int, detail: str) -> JSONResponse:
    response = JSONResponse(status_code=status_code, content={"detail": detail})
    _delete_cookie(response, OAUTH_STATE_COOKIE_NAME)
    return response


@router.get("/discord/callback")
async def discord_callback(request: Request, code: str, state: str):
    """Handle Discord OAuth2 callback, verify allowlist, and set session cookie."""
    expected_state = request.cookies.get(OAUTH_STATE_COOKIE_NAME)
    if not expected_state or not secrets.compare_digest(state, expected_state):
        return _oauth_error_response(
            status.HTTP_400_BAD_REQUEST,
            "Invalid OAuth state",
        )

    if not helpers.DISCORD_CLIENT_ID or not helpers.DISCORD_CLIENT_SECRET:
        return _oauth_error_response(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            "Discord OAuth is not configured",
        )

    async with httpx.AsyncClient(timeout=10.0) as client:
        token_resp = await client.post(
            DISCORD_TOKEN_URL,
            data={
                "client_id": helpers.DISCORD_CLIENT_ID,
                "client_secret": helpers.DISCORD_CLIENT_SECRET,
                "grant_type": "authorization_code",
                "code": code,
                "redirect_uri": helpers.DISCORD_REDIRECT_URI,
            },
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )
        if token_resp.status_code != 200:
            return _oauth_error_response(
                status.HTTP_401_UNAUTHORIZED,
                "Failed to exchange Discord authorization code",
            )
        discord_access_token = token_resp.json().get("access_token")
        if not discord_access_token:
            return _oauth_error_response(
                status.HTTP_401_UNAUTHORIZED,
                "Discord did not return an access token",
            )

        user_resp = await client.get(
            DISCORD_USER_URL,
            headers={"Authorization": f"Bearer {discord_access_token}"},
        )
        if user_resp.status_code != 200:
            return _oauth_error_response(
                status.HTTP_401_UNAUTHORIZED,
                "Failed to fetch Discord user profile",
            )
        profile = user_resp.json()

    discord_id = str(profile.get("id", ""))
    if not discord_id or not is_allowed_discord_id(discord_id):
        return _oauth_error_response(
            status.HTTP_403_FORBIDDEN,
            "Your Discord account is not authorized to access this app",
        )

    user = DiscordUser(
        id=discord_id,
        username=profile.get("username", ""),
        global_name=profile.get("global_name"),
        avatar=profile.get("avatar"),
    )
    session_token = create_session_token(user)

    response = RedirectResponse(url=f"{helpers.FRONTEND_URL.rstrip('/')}/admin")
    _delete_cookie(response, OAUTH_STATE_COOKIE_NAME)
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=session_token,
        httponly=True,
        secure=helpers.COOKIE_SECURE,
        samesite="lax",
        path="/",
        max_age=helpers.SESSION_EXPIRE_MINUTES * 60,
    )
    return response


@router.post("/logout")
async def logout(response: Response):
    """Clear the session cookie."""
    _delete_cookie(response, SESSION_COOKIE_NAME)
    return {"message": "Logged out"}


@router.get("/me", response_model=DiscordUser)
async def read_me(current_user: DiscordUser = Depends(get_current_user)):
    """Return the currently logged-in Discord user."""
    return current_user
