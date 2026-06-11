from pydantic import UUID4, EmailStr, BaseModel, Field, ConfigDict
from datetime import datetime
from typing import Optional


class User(BaseModel):
    """Схема пользователя (без пароля!)"""
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: UUID4
    email: EmailStr = Field(..., max_length=250)
    last_name: str = Field(..., min_length=1, max_length=50, alias="lastName")
    first_name: str = Field(..., min_length=1, max_length=50, alias="firstName")
    created_at: datetime = Field(..., alias="createdAt")
    updated_at: Optional[datetime] = Field(None, alias="updatedAt")
    is_active: bool = Field(default=True, alias="isActive")


class CreateUserRequest(BaseModel):
    """Запрос на регистрацию"""
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    email: EmailStr = Field(..., max_length=250)
    password: str = Field(..., min_length=4, max_length=72)
    last_name: str = Field(..., min_length=1, max_length=50, alias="lastName")
    first_name: str = Field(..., min_length=1, max_length=50, alias="firstName")


class UpdateUserRequest(BaseModel):
    """Запрос на обновление профиля (все поля опциональны)"""
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    email: Optional[EmailStr] = Field(None, max_length=250)
    password: Optional[str] = Field(None, min_length=4, max_length=72)
    last_name: Optional[str] = Field(None, min_length=1, max_length=50, alias="lastName")
    first_name: Optional[str] = Field(None, min_length=1, max_length=50, alias="firstName")


class GetUserResponse(BaseModel):
    """Ответ с данными пользователя"""
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)
    user: User
