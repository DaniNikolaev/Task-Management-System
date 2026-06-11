import uuid
from typing import TYPE_CHECKING, List

from sqlalchemy import Column, UUID, String, DateTime, Boolean
from sqlalchemy.orm import Mapped, relationship
from datetime import datetime

from api.utils.clients.database.mixin_model import MixinModel

if TYPE_CHECKING:
    from api.services.database.models import ProjectsModel, TasksModel, CommentsModel, AttachmentsModel


class UsersModel(MixinModel):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = Column(UUID, nullable=False, primary_key=True, default=uuid.uuid4)
    email: Mapped[str] = Column(String(length=250), nullable=False, unique=True, index=True)
    password: Mapped[str] = Column(String(length=250), nullable=False)

    last_name: Mapped[str] = Column(String(length=50), nullable=False)
    first_name: Mapped[str] = Column(String(length=50), nullable=False)

    created_at: Mapped[datetime] = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at: Mapped[datetime] = Column(DateTime, nullable=True, onupdate=datetime.utcnow)
    is_active: Mapped[bool] = Column(Boolean, default=True, nullable=False)

    # Связи с проектами
    owned_projects: Mapped[List["ProjectsModel"]] = relationship(
        "ProjectsModel",
        back_populates="owner_user",
        foreign_keys="ProjectsModel.owner_user_id",
        cascade="all, delete-orphan"
    )

    # Связи с задачами
    tasks: Mapped[List["TasksModel"]] = relationship(
        "TasksModel",
        back_populates="created_by_user",
        foreign_keys="TasksModel.created_by_user_id",
        cascade="all, delete-orphan"
    )

    # Связи с комментариями
    comments: Mapped[List["CommentsModel"]] = relationship(
        "CommentsModel",
        back_populates="author_user",
        cascade="all, delete-orphan"
    )

    # Связи с вложениями
    attachments: Mapped[List["AttachmentsModel"]] = relationship(
        "AttachmentsModel",
        back_populates="uploader",
        cascade="all, delete-orphan"
    )
