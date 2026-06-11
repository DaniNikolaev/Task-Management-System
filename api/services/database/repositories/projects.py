import uuid
from typing import Annotated, Sequence

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from api.services.database.client import get_database_session
from api.services.database.models import ProjectsModel
from api.utils.clients.database.repository import BasePostgresRepository


class ProjectsRepository(BasePostgresRepository):
    model = ProjectsModel

    async def filter_by_user(
            self,
            user_id: uuid.UUID
    ) -> Sequence[ProjectsModel]:
        """Получить проекты пользователя (владелец или участник)"""
        return await self.model.filter(
            self.session,
            options=(joinedload(self.model.owner_user),),
            clause_filter=(
                    self.model.owner_user_id == user_id,
            ),
            order_by=(self.model.created_at.desc(),),
        )

    async def get_by_id(self, project_id: uuid.UUID) -> ProjectsModel | None:
        """Получить проект по ID"""
        return await self.model.get(
            self.session,
            clause_filter=(self.model.id == project_id,),
        )

    async def create(self,  data) -> ProjectsModel:
        """Создать проект"""
        project = await self.model.create(self.session, **data)
        return await self.get_by_id(project.id)

    async def update(self, project_id: uuid.UUID,  data) -> ProjectsModel:
        """Обновить проект"""
        return await self.model.update(
            self.session, clause_filter=(self.model.id == project_id,), **data
        )

    async def delete(self, project_id: uuid.UUID) -> None:
        """Удалить проект (каскад удалит задачи)"""
        return await self.model.delete(
            self.session,
            clause_filter=(self.model.id == project_id,)
        )


async def get_projects_repository(
        session: Annotated[AsyncSession, Depends(get_database_session)]
) -> ProjectsRepository:
    return ProjectsRepository(session=session)
