import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Path, status

from api.apps.users.controllers.authentication import get_user_me
from api.apps.users.controllers.users import get_user, create_user, update_user, delete_user
from api.apps.users.schema.users import GetUserResponse, CreateUserRequest, UpdateUserRequest, User
from api.services.database.repositories.users import UsersRepository, get_users_repository
from api.utils.routes import APIRoutes

users_router = APIRouter(
    prefix=APIRoutes.USERS,
    tags=[APIRoutes.USERS.as_tag()]
)


@users_router.get('/me', response_model=GetUserResponse)
async def get_user_me_view(current_user: Annotated[User, Depends(get_user_me)]):
    """Получить текущий профиль (без запроса в БД)"""
    return GetUserResponse(user=current_user)


@users_router.get(
    '/{user_id}',
    dependencies=[Depends(get_user_me)],
    response_model=GetUserResponse,
)
async def get_user_view(
        user_id: Annotated[uuid.UUID, Path(description="ID пользователя")],
        users_repository: Annotated[UsersRepository, Depends(get_users_repository)],
):
    """Получить профиль пользователя по ID"""
    return await get_user(user_id, users_repository)


@users_router.post('', response_model=GetUserResponse, status_code=status.HTTP_201_CREATED)
async def create_user_view(
        request: CreateUserRequest,
        users_repository: Annotated[UsersRepository, Depends(get_users_repository)],
):
    """Зарегистрировать нового пользователя"""
    return await create_user(request, users_repository)


@users_router.patch(
    '/{user_id}',
    dependencies=[Depends(get_user_me)],
    response_model=GetUserResponse
)
async def update_user_view(
        user_id: uuid.UUID,
        request: UpdateUserRequest,
        users_repository: Annotated[UsersRepository, Depends(get_users_repository)],
):
    return await update_user(user_id, request, users_repository)


@users_router.delete(
    '/{user_id}',
    dependencies=[Depends(get_user_me)],
    status_code=status.HTTP_204_NO_CONTENT
)
async def delete_user_view(
        user_id: Annotated[uuid.UUID, Path(description="ID пользователя")],
        users_repository: Annotated[UsersRepository, Depends(get_users_repository)]
):
    """Удалить профиль (только свой или админ)"""
    return await delete_user(user_id, users_repository)
