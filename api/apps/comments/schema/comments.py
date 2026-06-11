from typing import Optional, List
from datetime import datetime

from pydantic import BaseModel, UUID4, Field, ConfigDict

from api.utils.schema.database import DatabaseSchema


class Comment(DatabaseSchema):
    """Схема комментария"""
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: UUID4
    content: str = Field(..., min_length=1, max_length=5000)
    is_edited: bool = Field(default=False, alias="isEdited")
    related_task_id: UUID4 = Field(..., alias="relatedTaskId")
    author_user_id: UUID4 = Field(..., alias="authorUserId")
    created_at: datetime = Field(..., alias="createdAt")
    updated_at: Optional[datetime] = Field(None, alias="updatedAt")


class CreateCommentRequest(BaseModel):
    """Запрос на создание комментария"""
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)
    content: str = Field(..., min_length=1, max_length=5000)


class UpdateCommentRequest(BaseModel):
    """Запрос на обновление комментария"""
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)
    content: Optional[str] = Field(None, min_length=1, max_length=5000)


class GetCommentsResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)
    """Ответ со списком комментариев"""
    comments: List[Comment]


class GetCommentResponse(BaseModel):
    """Ответ с одним комментарием"""
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)
    comment: Comment
