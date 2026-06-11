from sqlalchemy import delete
from sqlalchemy.ext.asyncio import AsyncSession

from api.utils.clients.database.abstract_model import AbstractModel
from api.utils.clients.database.query import build_query
from api.utils.clients.database.types import ColumnExpressionType


class DeleteModel(AbstractModel):
    __abstract__ = True

    @classmethod
    async def delete(
            cls,
            session: AsyncSession,
            clause_filter: ColumnExpressionType,
            **kwargs
    ) -> None:
        query = delete(cls).filter_by(**kwargs)
        query = await build_query(query, clause_filter=clause_filter)

        await session.execute(query)
        await session.commit()
