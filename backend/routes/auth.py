from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm

import oauth2
import schema
from config import settings

router = APIRouter()


@router.post("/login", response_model=schema.Token)
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()]):
    if not oauth2.authenticate_admin(form.username, form.password):
        # one generic message for wrong username AND wrong password
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="invalid credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = oauth2.create_access_token({"sub": settings.admin_username})
    return {"access_token": token, "token_type": "bearer"}