from typing_extensions import Self

from sqlalchemy.ext.asyncio import AsyncSession

from api.utils.clients.database.abstract_model import AbstractModel
from api.utils.clients.database.query import build_query
from api.utils.clients.database.types import ColumnExpressionType


class UpdateModel(AbstractModel):
    __abstract__ = True

    @classmethod
    async def update(
            cls,
            session: AsyncSession,
            clause_filter: ColumnExpressionType,
            **kwargs
    ) -> Self | None:
        query = cls.__table__.update().values(**kwargs).returning(cls)
        query = await build_query(query, clause_filter=clause_filter)

        result = await session.execute(query)
        await session.commit()

        if result := result.mappings().first():
            return cls(**result)
