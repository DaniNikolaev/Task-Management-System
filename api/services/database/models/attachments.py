# api/services/database/models/attachments.py
import uuid
from typing import TYPE_CHECKING
from pathlib import Path

from sqlalchemy import Column, UUID, String, ForeignKey, DateTime
from sqlalchemy.orm import Mapped, relationship
from datetime import datetime

from api.utils.clients.database.mixin_model import MixinModel
from api.config import settings

if TYPE_CHECKING:
    from api.services.database.models import UsersModel, TasksModel


class AttachmentsModel(MixinModel):
    __tablename__ = "attachments"

    id: Mapped[uuid.UUID] = Column(UUID, nullable=False, primary_key=True, default=uuid.uuid4)
    filename: Mapped[str] = Column(String(length=250), nullable=False)
    directory: Mapped[str] = Column(String(length=250), nullable=False)

    created_at: Mapped[datetime] = Column(DateTime, nullable=False, default=datetime.utcnow)

    # Задача
    task: Mapped["TasksModel"] = relationship(
        "TasksModel",
        back_populates="attachments"
    )
    task_id: Mapped[uuid.UUID] = Column(
        UUID,
        ForeignKey("tasks.id", ondelete="CASCADE"),
        nullable=False
    )

    # Загрузивший пользователь
    uploader: Mapped["UsersModel"] = relationship(
        "UsersModel",
        back_populates="attachments"
    )
    uploaded_by: Mapped[uuid.UUID] = Column(
        UUID,
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=False
    )

    @property
    def system_file(self) -> Path:
        return settings.storage_directory.joinpath(self.directory, self.filename)

    @property
    def system_directory(self) -> Path:
        return settings.storage_directory.joinpath(self.directory)
