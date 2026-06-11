from enum import Enum

from typing import Optional, List
from datetime import datetime

from pydantic import BaseModel, UUID4, Field, ConfigDict

from api.utils.schema.database import DatabaseSchema


class TaskStatus(str, Enum):
    TODO = "todo"
    IN_PROGRESS = "in_progress"
    DONE = "done"


class Priority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class Task(DatabaseSchema):
    """Схема задачи"""
    model_config = ConfigDict(from_attributes=True)

    id: UUID4
    title: str = Field(..., min_length=3, max_length=250)
    description: Optional[str] = Field(None, max_length=2000)
    status: TaskStatus = Field(default=TaskStatus.TODO)
    priority: Priority = Field(default=Priority.MEDIUM)
    estimated_time: Optional[str] = Field(None, max_length=50, alias="estimatedTime")

    related_project_id: UUID4 = Field(..., alias="relatedProjectId")
    created_by_user_id: UUID4 = Field(..., alias="createdByUserId")

    created_at: datetime = Field(..., alias="createdAt")
    updated_at: Optional[datetime] = Field(None, alias="updatedAt")

    # Вложенные объекты (опционально, для детального просмотра)
    # attachments: Optional[List["Attachment"]] = Field(default=[])
    # comments: Optional[List["Comment"]] = Field(default=[])


class CreateTaskRequest(BaseModel):
    """Запрос на создание задачи"""
    model_config = ConfigDict(populate_by_name=True)

    title: str = Field(..., min_length=3, max_length=250)
    description: Optional[str] = Field(None, max_length=2000)
    status: TaskStatus = Field(default=TaskStatus.TODO)
    priority: Priority = Field(default=Priority.MEDIUM)
    estimated_time: Optional[str] = Field(None, max_length=50, alias="estimatedTime")
    # created_by_user_id НЕТ - берётся из токена!
    # related_project_id НЕТ - берётся из пути URL!


class UpdateTaskRequest(BaseModel):
    """Запрос на обновление задачи (все поля опциональны)"""
    model_config = ConfigDict(populate_by_name=True)
    title: Optional[str] = Field(None, min_length=3, max_length=250)
    description: Optional[str] = Field(None, max_length=2000)
    status: Optional[TaskStatus] = None
    priority: Optional[Priority] = None
    estimated_time: Optional[str] = Field(None, max_length=50, alias="estimatedTime")


class GetTasksResponse(BaseModel):
    """Ответ со списком задач"""
    tasks: List[Task]


class GetTaskResponse(BaseModel):
    """Ответ с одной задачей"""
    task: Task
