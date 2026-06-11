import uuid
from enum import Enum
from typing import TYPE_CHECKING, Optional

from sqlalchemy import Column, UUID, String, Text, ForeignKey, DateTime, Enum as SQLEnum
from sqlalchemy.orm import Mapped, relationship
from datetime import datetime

from api.utils.clients.database.mixin_model import MixinModel

if TYPE_CHECKING:
    from api.services.database.models import UsersModel, AttachmentsModel, CommentsModel


class TaskStatus(str, Enum):
    TODO = "todo"
    IN_PROGRESS = "in_progress"
    DONE = "done"


class Priority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class TasksModel(MixinModel):
    __tablename__ = "tasks"

    id: Mapped[uuid.UUID] = Column(UUID, nullable=False, primary_key=True, default=uuid.uuid4)
    title: Mapped[str] = Column(String(length=250), nullable=False)
    description: Mapped[Optional[str]] = Column(Text, nullable=True)

    status: Mapped[TaskStatus] = Column(
        SQLEnum(TaskStatus, name="task_status"),
        nullable=False,
        default=TaskStatus.TODO
    )
    priority: Mapped[Priority] = Column(
        SQLEnum(Priority, name="task_priority"),
        nullable=False,
        default=Priority.MEDIUM
    )

    estimated_time: Mapped[Optional[str]] = Column(String(length=50), nullable=True)

    created_at: Mapped[datetime] = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at: Mapped[Optional[datetime]] = Column(DateTime, nullable=True, onupdate=datetime.utcnow)

    # Связи
    created_by_user_id: Mapped[uuid.UUID] = Column(
        UUID,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )
    created_by_user: Mapped["UsersModel"] = relationship(
        "UsersModel",
        back_populates="tasks",
        foreign_keys=[created_by_user_id]
    )

    related_project_id: Mapped[uuid.UUID] = Column(
        UUID,
        ForeignKey("projects.id", ondelete="CASCADE"),
        nullable=False
    )

    # Каскадные связи
    attachments: Mapped[list["AttachmentsModel"]] = relationship(
        "AttachmentsModel",
        back_populates="task",
        cascade="all, delete-orphan"
    )
    comments: Mapped[list["CommentsModel"]] = relationship(
        "CommentsModel",
        back_populates="related_task",
        cascade="all, delete-orphan"
    )
