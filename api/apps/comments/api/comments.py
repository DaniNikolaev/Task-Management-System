import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Path, status

from api.apps.comments.controllers.comments import (
    get_comment,
    update_comment,
    delete_comment
)
from api.apps.comments.schema.comments import (
    GetCommentResponse,
    UpdateCommentRequest
)
from api.apps.users.controllers.authentication import get_user_me
from api.apps.users.schema.users import User
from api.services.database.repositories.comments import CommentsRepository, get_comments_repository
from api.utils.routes import APIRoutes

comments_router = APIRouter(
    prefix=APIRoutes.COMMENTS,
    tags=[APIRoutes.COMMENTS.as_tag()]
)


@comments_router.get(
    '/{comment_id}',
    dependencies=[Depends(get_user_me)],
    response_model=GetCommentResponse
)
async def get_comment_view(
        comment_id: Annotated[uuid.UUID, Path(description="ID комментария")],
        comments_repository: Annotated[CommentsRepository, Depends(get_comments_repository)]
):
    """Получить комментарий по ID"""
    return await get_comment(comment_id, comments_repository)


@comments_router.patch(
    '/{comment_id}',
    dependencies=[Depends(get_user_me)],
    response_model=GetCommentResponse
)
async def update_comment_view(
        comment_id: Annotated[uuid.UUID, Path(description="ID комментария")],
        request: UpdateCommentRequest,
        comments_repository: Annotated[CommentsRepository, Depends(get_comments_repository)],
        current_user: User = Depends(get_user_me)
):
    """Обновить комментарий"""
    return await update_comment(comment_id, request, comments_repository, current_user)


@comments_router.delete(
    '/{comment_id}',
    dependencies=[Depends(get_user_me)],
    status_code=status.HTTP_204_NO_CONTENT
)
async def delete_comment_view(
        comment_id: Annotated[uuid.UUID, Path(description="ID комментария")],
        comments_repository: Annotated[CommentsRepository, Depends(get_comments_repository)],
        current_user: User = Depends(get_user_me)
):
    """Удалить комментарий"""
    return await delete_comment(comment_id, comments_repository, current_user)
