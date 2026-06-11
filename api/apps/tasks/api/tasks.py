import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Path, UploadFile, File, status, Form

from api.apps.attachments.controllers.attachments import create_attachment, get_task_attachments
from api.apps.attachments.schema.attachments import GetAttachmentResponse, CreateAttachmentRequest, \
    GetAttachmentsResponse
from api.apps.comments.controllers.comments import get_comments, create_comment
from api.apps.comments.schema.comments import GetCommentsResponse, GetCommentResponse, CreateCommentRequest
from api.apps.tasks.controllers.tasks import (
    get_task,
    update_task,
    delete_task
)
from api.apps.tasks.schema.tasks import (
    GetTaskResponse,
    UpdateTaskRequest
)
from api.apps.users.controllers.authentication import get_user_me
from api.apps.users.schema.users import User
from api.services.database.repositories.attachments import AttachmentsRepository, get_attachments_repository
from api.services.database.repositories.comments import CommentsRepository, get_comments_repository
from api.services.database.repositories.tasks import TasksRepository, get_tasks_repository
from api.utils.routes import APIRoutes

tasks_router = APIRouter(
    prefix=APIRoutes.TASKS,
    tags=[APIRoutes.TASKS.as_tag()]
)


@tasks_router.get(
    '/{task_id}',
    dependencies=[Depends(get_user_me)],
    response_model=GetTaskResponse
)
async def get_task_view(
        task_id: Annotated[uuid.UUID, Path(description="ID задачи")],
        tasks_repository: Annotated[TasksRepository, Depends(get_tasks_repository)]
):
    """Получить задачу по ID"""
    return await get_task(task_id, tasks_repository)


@tasks_router.patch(
    '/{task_id}',
    dependencies=[Depends(get_user_me)],
    response_model=GetTaskResponse
)
async def update_task_view(
        task_id: Annotated[uuid.UUID, Path(description="ID задачи")],
        request: UpdateTaskRequest,
        tasks_repository: Annotated[TasksRepository, Depends(get_tasks_repository)]
):
    """Обновить задачу"""
    return await update_task(task_id, request, tasks_repository)


@tasks_router.delete(
    '/{task_id}',
    dependencies=[Depends(get_user_me)],
    status_code=status.HTTP_204_NO_CONTENT
)
async def delete_task_view(
        task_id: Annotated[uuid.UUID, Path(description="ID задачи")],
        tasks_repository: Annotated[TasksRepository, Depends(get_tasks_repository)]
):
    """Удалить задачу"""
    return await delete_task(task_id, tasks_repository)


@tasks_router.get(
    '/{task_id}/attachments',  # → /api/v1/attachments/tasks/{id}/attachments
    response_model=GetAttachmentsResponse,
    dependencies=[Depends(get_user_me)]  # ← Требуется авторизация
)
async def get_task_attachments_view(
    task_id: Annotated[uuid.UUID, Path(description="ID задачи")],
    attachments_repository: Annotated[AttachmentsRepository, Depends(get_attachments_repository)]
):
    """Получить список вложений для задачи"""
    return await get_task_attachments(task_id, attachments_repository)


@tasks_router.post(
    '/{task_id}/attachments',
    dependencies=[Depends(get_user_me)],
    response_model=GetAttachmentResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_attachment_view(
        task_id: Annotated[uuid.UUID, Path(description="ID задачи")],
        filename: Annotated[str, Form(min_length=1, max_length=255)],
        directory: Annotated[str, Form(min_length=1, max_length=1024)],
        upload_file: Annotated[UploadFile, File(description="Файл для загрузки")],
        attachments_repository: Annotated[AttachmentsRepository, Depends(get_attachments_repository)],
        current_user: User = Depends(get_user_me)
):
    """Загрузить вложение к задаче"""
    request = CreateAttachmentRequest(filename=filename, directory=directory)
    return await create_attachment(task_id, request, upload_file, attachments_repository, current_user)


@tasks_router.get(
    '/{task_id}/comments',
    dependencies=[Depends(get_user_me)],
    response_model=GetCommentsResponse
)
async def get_comments_view(
        task_id: Annotated[uuid.UUID, Path(description="ID задачи")],
        comments_repository: Annotated[CommentsRepository, Depends(get_comments_repository)] = None
):
    """Получить список комментариев задачи"""
    return await get_comments(task_id, comments_repository)


@tasks_router.post(
    '/{task_id}/comments',
    dependencies=[Depends(get_user_me)],
    response_model=GetCommentResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_comment_view(
        task_id: Annotated[uuid.UUID, Path(description="ID задачи")],
        request: CreateCommentRequest,
        comments_repository: Annotated[CommentsRepository, Depends(get_comments_repository)],
        current_user: User = Depends(get_user_me)
):
    """Создать комментарий к задаче"""
    return await create_comment(task_id, request, comments_repository, current_user)
