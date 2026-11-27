import secrets
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jwt.exceptions import InvalidTokenError
from pwdlib import PasswordHash

from config import settings

password_hasher = PasswordHash.recommended()  # argon2
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")


def authenticate_admin(username: str, password: str) -> bool:
    # Always check the password, even if the username is wrong, so response
    # time doesn't reveal whether the username was right.
    password_ok = password_hasher.verify(password, settings.admin_password_hash)
    username_ok = secrets.compare_digest(
        username.encode(), settings.admin_username.encode()
    )
    return password_ok and username_ok


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    to_encode["exp"] = datetime.now(timezone.utc) + timedelta(
        minutes=settings.access_token_expire_minutes
    )
    return jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)


def get_current_admin(token: str = Depends(oauth2_scheme)) -> str:
    creds_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(
            token,
            settings.secret_key,
            algorithms=[settings.algorithm],
            options={"require": ["exp"]},
        )
    except InvalidTokenError:
        raise creds_exception

    if payload.get("sub") != settings.admin_username:
        raise creds_exception
    return payload["sub"]