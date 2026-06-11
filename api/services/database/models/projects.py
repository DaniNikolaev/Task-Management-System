import uuid
from typing import TYPE_CHECKING

from sqlalchemy import Column, UUID, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import Mapped, relationship
from datetime import datetime

from api.utils.clients.database.mixin_model import MixinModel

if TYPE_CHECKING:
    from api.services.database.models import UsersModel


class ProjectsModel(MixinModel):
    __tablename__ = "projects"

    id: Mapped[uuid.UUID] = Column(UUID, nullable=False, primary_key=True, default=uuid.uuid4)
    title: Mapped[str] = Column(String(length=250), nullable=False)
    description: Mapped[str] = Column(Text, nullable=True)

    created_at: Mapped[datetime] = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at: Mapped[datetime] = Column(DateTime, nullable=True, onupdate=datetime.utcnow)

    # Владелец проекта
    owner_user_id: Mapped[uuid.UUID] = Column(
        UUID,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )
    owner_user: Mapped["UsersModel"] = relationship(
        "UsersModel",
        back_populates="owned_projects",
        foreign_keys="ProjectsModel.owner_user_id"
    )
