import uuid
from typing import Annotated, Sequence

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from api.services.database.client import get_database_session
from api.services.database.models import CommentsModel
from api.utils.clients.database.repository import BasePostgresRepository


class CommentsRepository(BasePostgresRepository):
    model = CommentsModel

    async def filter_by_task(
            self,
            task_id: uuid.UUID,
    ) -> Sequence[CommentsModel]:
        """Получить все комментарии задачи (с пагинацией)"""
        return await self.model.filter(
            self.session,
            clause_filter=(self.model.related_task_id == task_id,),
            order_by=(self.model.created_at.asc(),)
        )

    async def get_by_id(self, comment_id: uuid.UUID) -> CommentsModel | None:
        """Получить комментарий по ID с данными автора"""
        return await self.model.get(
            self.session,
            clause_filter=(self.model.id == comment_id,),
        )

    async def create(self, data: dict) -> CommentsModel:
        """Создать комментарий"""
        return await self.model.create(self.session, **data)

    async def update(self, comment_id: uuid.UUID, data: dict) -> CommentsModel:
        """Обновить комментарий"""
        return await self.model.update(
            self.session,
            clause_filter=(self.model.id == comment_id,),
            **data
        )

    async def delete(self, comment_id: uuid.UUID) -> None:
        """Удалить комментарий"""
        return await self.model.delete(
            self.session,
            clause_filter=(self.model.id == comment_id,)
        )


async def get_comments_repository(
        session: Annotated[AsyncSession, Depends(get_database_session)]
) -> CommentsRepository:
    return CommentsRepository(session=session)
