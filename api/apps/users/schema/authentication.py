from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, EmailStr, UUID4, ConfigDict


class Token(BaseModel):
    """Схема токенов"""
    model_config = ConfigDict(populate_by_name=True)

    token_type: str = Field(alias="tokenType", default="bearer")
    access_token: str = Field(alias="accessToken")
    refresh_token: str = Field(alias="refreshToken")


class TokenData(BaseModel):
    """Данные из токена"""
    user_id: UUID4
    expire: Optional[datetime] = None


class LoginRequest(BaseModel):
    """Запрос на вход"""
    email: EmailStr = Field(..., max_length=250)
    password: str = Field(..., min_length=4, max_length=250)


class LoginResponse(BaseModel):
    """Ответ после входа"""
    token: Token


class RefreshRequest(BaseModel):
    """Запрос на обновление токена"""
    refresh_token: str = Field(..., alias="refreshToken")


class LogoutRequest(BaseModel):
    """Запрос на выход"""
    access_token: Optional[str] = Field(None, alias="accessToken")
    refresh_token: Optional[str] = Field(None, alias="refreshToken")
