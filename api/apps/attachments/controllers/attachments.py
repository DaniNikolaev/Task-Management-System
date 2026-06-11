import uuid
from fastapi import UploadFile, HTTPException, status

from api.apps.attachments.schema.attachments import GetAttachmentResponse, Attachment, CreateAttachmentRequest, \
    GetAttachmentsResponse
from api.apps.users.schema.users import User
from api.services.database.repositories.attachments import AttachmentsRepository


async def get_task_attachments(
        task_id: uuid.UUID,
        attachments_repository: AttachmentsRepository
) -> GetAttachmentsResponse:
    """Получить список вложений задачи"""

    # ✅ Вызываем репозиторий
    attachments = await attachments_repository.filter_by_task(task_id)

    # ✅ Возвращаем в формате схемы
    return GetAttachmentsResponse(
        attachments=[Attachment.model_validate(a) for a in attachments]
    )


async def get_attachment(
        attachment_id: uuid.UUID,
        attachments_repository: AttachmentsRepository
) -> GetAttachmentResponse:
    """Получить вложение по ID"""
    database_attachment = await attachments_repository.get_by_id(attachment_id)
    if not database_attachment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attachment not found"
        )

    return GetAttachmentResponse(attachment=Attachment.model_validate(database_attachment))


async def create_attachment(
        task_id: uuid.UUID,
        request: CreateAttachmentRequest,
        upload_file: UploadFile,
        attachments_repository: AttachmentsRepository,
        current_user: User
) -> GetAttachmentResponse:
    """Создать вложение для задачи"""
    # Генерация безопасного имени файла
    data = {
        "filename": request.filename,
        "directory": request.directory,
        "task_id": task_id,
        "uploaded_by": current_user.id
    }
    database_attachment = await attachments_repository.create(data)

    database_attachment.system_directory.mkdir(exist_ok=True)
    database_attachment.system_file.touch(exist_ok=True)
    database_attachment.system_file.write_bytes(await upload_file.read())

    return GetAttachmentResponse(attachment=Attachment.model_validate(database_attachment))


async def delete_attachment(
        attachment_id: uuid.UUID,
        attachments_repository: AttachmentsRepository
):
    """Удалить вложение"""
    database_attachment = await attachments_repository.get_by_id(attachment_id)
    if not database_attachment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attachment not found"
        )

    # Удаление файла с диска
    database_attachment.system_file.unlink(missing_ok=True)

    # Удаление записи из БД
    await attachments_repository.delete(attachment_id)
    return None
