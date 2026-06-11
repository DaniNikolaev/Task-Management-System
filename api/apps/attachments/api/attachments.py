import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Path, status

from api.apps.attachments.controllers.attachments import (
    get_attachment,
    delete_attachment
)
from api.apps.attachments.schema.attachments import GetAttachmentResponse
from api.apps.users.controllers.authentication import get_user_me

from api.services.database.repositories.attachments import (
    AttachmentsRepository,
    get_attachments_repository
)
from api.utils.routes import APIRoutes

attachments_router = APIRouter(
    prefix=APIRoutes.ATTACHMENTS,
    tags=[APIRoutes.ATTACHMENTS.as_tag()]
)


@attachments_router.get(
    '/{attachment_id}',
    dependencies=[Depends(get_user_me)],
    response_model=GetAttachmentResponse
)
async def get_attachment_view(
        attachment_id: Annotated[uuid.UUID, Path(description="ID вложения")],
        attachments_repository: Annotated[AttachmentsRepository, Depends(get_attachments_repository)]
):
    """Получить информацию о вложении"""
    return await get_attachment(attachment_id, attachments_repository)


@attachments_router.delete(
    '/{attachment_id}',
    dependencies=[Depends(get_user_me)],
    status_code=status.HTTP_204_NO_CONTENT
)
async def delete_attachment_view(
        attachment_id: Annotated[uuid.UUID, Path(description="ID вложения")],
        attachments_repository: Annotated[AttachmentsRepository, Depends(get_attachments_repository)]
):
    """Удалить вложение"""
    return await delete_attachment(attachment_id, attachments_repository)
