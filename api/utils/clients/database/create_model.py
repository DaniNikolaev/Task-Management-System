from typing_extensions import Self

from sqlalchemy import insert
from sqlalchemy.ext.asyncio import AsyncSession

from api.utils.clients.database.abstract_model import AbstractModel


class CreateModel(AbstractModel):
    __abstract__ = True

    @classmethod
    async def create(cls, session: AsyncSession, **kwargs) -> Self:
        query = insert(cls).values(**kwargs).returning(cls)

        result = await session.execute(query)
        await session.commit()

        return result.scalars().first()
