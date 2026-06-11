import uuid
from datetime import datetime

from fastapi import HTTPException, status

from api.apps.comments.schema.comments import (
    GetCommentResponse,
    Comment,
    GetCommentsResponse,
    CreateCommentRequest,
    UpdateCommentRequest
)
from api.apps.users.schema.users import User
from api.services.database.repositories.comments import CommentsRepository


async def get_comment(
        comment_id: uuid.UUID,
        comments_repository: CommentsRepository
) -> GetCommentResponse:
    """Получить комментарий по ID"""
    comment = await comments_repository.get_by_id(comment_id)
    if not comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment not found"
        )

    return GetCommentResponse(comment=Comment.model_validate(comment))


async def get_comments(
        task_id: uuid.UUID,
        comments_repository: CommentsRepository
) -> GetCommentsResponse:
    """Получить список комментариев задачи"""
    comments = await comments_repository.filter_by_task(task_id)

    return GetCommentsResponse(
        comments=[Comment.model_validate(comment) for comment in comments],
    )


async def create_comment(
        task_id: uuid.UUID,
        request: CreateCommentRequest,
        comments_repository: CommentsRepository,
        current_user: User
) -> GetCommentResponse:
    """Создать комментарий к задаче"""
    # Автор берётся из токена, а не из запроса!
    data = {
        "content": request.content,
        "related_task_id": task_id,
        "author_user_id": current_user.id,
        "is_edited": False,
        "created_at": datetime.utcnow()
    }

    comment = await comments_repository.create(data)

    return GetCommentResponse(comment=Comment.model_validate(comment))


async def update_comment(
        comment_id: uuid.UUID,
        request: UpdateCommentRequest,
        comments_repository: CommentsRepository,
        current_user: User
) -> GetCommentResponse:
    """Обновить комментарий (только автор может редактировать)"""
    await get_comment(comment_id, comments_repository)
    comment = await comments_repository.get_by_id(comment_id)
    if not comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment not found"
        )

    if comment.author_user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only comment author can edit"
        )

    update_data = {
        "content": request.content,
        "is_edited": True,
        "updated_at": datetime.utcnow()
    }

    comment = await comments_repository.update(comment_id, update_data)

    return GetCommentResponse(comment=Comment.model_validate(comment))


async def delete_comment(
        comment_id: uuid.UUID,
        comments_repository: CommentsRepository,
        current_user: User
):
    """Удалить комментарий (только автор или владелец задачи)"""
    comment = await comments_repository.get_by_id(comment_id)
    if not comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment not found"
        )

    if comment.author_user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only comment author or task owner can delete"
        )

    await comments_repository.delete(comment_id)
    return None
