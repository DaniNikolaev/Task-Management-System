from typing import Optional, List
from datetime import datetime

from pydantic import BaseModel, UUID4, Field, ConfigDict

from api.utils.schema.database import DatabaseSchema


class Project(DatabaseSchema):
    """Схема проекта"""
    model_config = ConfigDict(from_attributes=True)

    id: UUID4
    title: str = Field(..., min_length=3, max_length=250)
    description: Optional[str] = Field(None, max_length=1000)
    owner_user_id: UUID4 = Field(..., alias="ownerUserId")
    created_at: datetime = Field(..., alias="createdAt")
    updated_at: Optional[datetime] = Field(None, alias="updatedAt")


class CreateProjectRequest(BaseModel):
    """Запрос на создание проекта"""
    title: str = Field(..., min_length=3, max_length=250)
    description: Optional[str] = Field(None, max_length=1000)
    # owner_user_id НЕТ - берётся из токена!


class UpdateProjectRequest(BaseModel):
    """Запрос на обновление проекта (все поля опциональны)"""
    model_config = ConfigDict(populate_by_name=True)
    title: Optional[str] = Field(None, min_length=3, max_length=250)
    description: Optional[str] = Field(None, max_length=1000)


class GetProjectsResponse(BaseModel):
    """Ответ со списком проектов"""
    projects: List[Project]


class GetProjectResponse(BaseModel):
    """Ответ с одним проектом"""
    project: Project
