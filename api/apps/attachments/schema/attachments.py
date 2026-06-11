from pydantic import BaseModel, UUID4, computed_field, HttpUrl, Field, ConfigDict
from datetime import datetime

from api.config import settings
from api.utils.schema.database import DatabaseSchema


class Attachment(DatabaseSchema):
    """Схема вложения (соответствует модели в БД)"""
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: UUID4
    filename: str = Field(..., max_length=250)
    directory: str = Field(..., max_length=250)
    task_id: UUID4 = Field(..., alias="taskId")
    uploaded_by: UUID4 = Field(..., alias="uploadedBy")
    created_at: datetime = Field(..., alias="createdAt")

    @computed_field
    @property
    def url(self) -> HttpUrl:
        """Генерация URL для скачивания файла"""
        return HttpUrl(f'{settings.app_host}static/{self.directory}/{self.filename}')


class CreateAttachmentRequest(BaseModel):
    """Запрос на создание вложения (для внутренней логики)"""
    filename: str
    directory: str


class GetAttachmentResponse(BaseModel):
    """Ответ API (обёрнутая структура как в схеме)"""
    attachment: Attachment


class GetAttachmentsResponse(BaseModel):
    """Ответ API для списка вложений"""
    attachments: list[Attachment]
