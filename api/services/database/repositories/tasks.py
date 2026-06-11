import uuid
from typing import Annotated, Sequence, Optional

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from api.services.database.client import get_database_session
from api.services.database.models import TasksModel
from api.utils.clients.database.repository import BasePostgresRepository


class TasksRepository(BasePostgresRepository):
    model = TasksModel

    async def filter_by_project(
            self,
            project_id: uuid.UUID,
            status: Optional[str] = None,
            priority: Optional[str] = None,
            limit: int = 20,
            offset: int = 0
    ) -> Sequence[TasksModel]:
        """Получить задачи проекта с фильтрами"""
        filters = [self.model.related_project_id == project_id]

        if status:
            filters.append(self.model.status == status)
        if priority:
            filters.append(self.model.priority == priority)

        return await self.model.filter(
            self.session,
            clause_filter=tuple(filters),
            order_by=(self.model.created_at.desc(),),
            limit=limit,
            offset=offset
        )

    async def get_by_id(self, task_id: uuid.UUID) -> TasksModel | None:
        """Получить задачу по ID со всеми связями"""
        return await self.model.get(
            self.session,
            clause_filter=(self.model.id == task_id,),
        )

    async def create(self, data) -> TasksModel:
        """Создать задачу"""
        task = await self.model.create(self.session, **data)
        return await self.get_by_id(task.id)

    async def update(self, task_id: uuid.UUID, data: dict) -> TasksModel:
        return await self.model.update(
            self.session, clause_filter=(self.model.id == task_id,), **data
        )

    async def delete(self, task_id: uuid.UUID) -> None:
        """Удалить задачу (каскад удалит вложения и комментарии)"""
        return await self.model.delete(
            self.session,
            clause_filter=(self.model.id == task_id,)
        )


async def get_tasks_repository(
        session: Annotated[AsyncSession, Depends(get_database_session)]
) -> TasksRepository:
    return TasksRepository(session=session)
