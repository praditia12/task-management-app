from typing import Literal

from pydantic import BaseModel, EmailStr, SecretStr

from app.schemas.user import UserRead


class LoginRequest(BaseModel):
    email: EmailStr
    password: SecretStr


class TokenResponse(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"
    user: UserRead
