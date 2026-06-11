import uuid
from typing import Annotated, Sequence

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from api.services.database.client import get_database_session
from api.services.database.models import AttachmentsModel
from api.utils.clients.database.repository import BasePostgresRepository


class AttachmentsRepository(BasePostgresRepository):
    model = AttachmentsModel

    async def filter_by_task(self, task_id: uuid.UUID) -> Sequence[AttachmentsModel]:
        """Получить все вложения для задачи"""
        return await self.model.filter(
            self.session,
            clause_filter=(self.model.task_id == task_id,)
        )

    async def get_by_id(self, attachment_id: uuid.UUID) -> AttachmentsModel | None:
        """Получить вложение по ID"""
        return await self.model.get(
            self.session,
            clause_filter=(self.model.id == attachment_id,)
        )

    async def create(self, data: dict) -> AttachmentsModel:
        """Создать вложение"""
        return await self.model.create(self.session, **data)

    async def delete(self, attachment_id: uuid.UUID) -> None:
        """Удалить вложение"""
        return await self.model.delete(
            self.session,
            clause_filter=(self.model.id == attachment_id,)
        )


async def get_attachments_repository(
        session: Annotated[AsyncSession, Depends(get_database_session)]
) -> AttachmentsRepository:
    return AttachmentsRepository(session=session)
