import uuid
from typing import TYPE_CHECKING

from sqlalchemy import Column, UUID, Text, ForeignKey, Boolean, DateTime
from sqlalchemy.orm import Mapped, relationship
from datetime import datetime

from api.utils.clients.database.mixin_model import MixinModel

if TYPE_CHECKING:
    from api.services.database.models import UsersModel, TasksModel


class CommentsModel(MixinModel):
    __tablename__ = "comments"

    id: Mapped[uuid.UUID] = Column(UUID, nullable=False, primary_key=True, default=uuid.uuid4)
    content: Mapped[str] = Column(Text, nullable=False)
    is_edited: Mapped[bool] = Column(Boolean, nullable=False, default=False)

    created_at: Mapped[datetime] = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at: Mapped[datetime] = Column(DateTime, nullable=True, onupdate=datetime.utcnow)

    # Связи
    related_task_id: Mapped[uuid.UUID] = Column(
        UUID,
        ForeignKey("tasks.id", ondelete="CASCADE"),
        nullable=False
    )
    related_task: Mapped["TasksModel"] = relationship(
        "TasksModel",
        back_populates="comments",
        foreign_keys=[related_task_id]
    )
    author_user: Mapped["UsersModel"] = relationship(
        "UsersModel",
        back_populates="comments"
    )
    author_user_id: Mapped[uuid.UUID] = Column(
        UUID,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )
