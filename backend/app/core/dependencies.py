from __future__ import annotations

from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.security import verify_token

security = HTTPBearer(auto_error=True)


async def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
) -> dict:
    """Returns JWT claims: sub (email), uid (user id string)."""
    payload = verify_token(credentials.credentials)
    if payload is None:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    email = payload.get("sub")
    uid = payload.get("uid")
    if not email or not uid:
        raise HTTPException(status_code=401, detail="Invalid token payload")
    return {"email": str(email), "user_id": str(uid), "raw": payload}
