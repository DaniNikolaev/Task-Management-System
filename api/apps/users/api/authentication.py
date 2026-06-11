from typing import Annotated

from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm

from api.apps.users.controllers.authentication import login, refresh, logout, get_user_me
from api.apps.users.schema.authentication import (
    LoginRequest,
    LoginResponse,
    RefreshRequest,
    LogoutRequest
)
from api.services.database.repositories.users import UsersRepository, get_users_repository
from api.utils.routes import APIRoutes

authentication_router = APIRouter(
    prefix=APIRoutes.AUTHENTICATION,
    tags=[APIRoutes.AUTHENTICATION.as_tag()]
)


@authentication_router.post("/token", response_model=LoginResponse, include_in_schema=False)
async def login_for_access_token(
        form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
        users_repository: Annotated[UsersRepository, Depends(get_users_repository)],
):
    """OAuth2 совместимый эндпоинт для совместимости с инструментами"""
    request = LoginRequest(email=form_data.username, password=form_data.password)
    return await login(request, users_repository)


@authentication_router.post('/login', response_model=LoginResponse, status_code=status.HTTP_200_OK)
async def login_view(
        request: LoginRequest,
        users_repository: Annotated[UsersRepository, Depends(get_users_repository)],
):
    """Вход по email и паролю"""
    return await login(request, users_repository)


@authentication_router.post('/refresh', response_model=LoginResponse)
async def refresh_view(
        request: RefreshRequest,
        users_repository: Annotated[UsersRepository, Depends(get_users_repository)],
):
    """Обновление access токена через refresh токен"""
    return await refresh(request, users_repository)


@authentication_router.post('/logout', status_code=status.HTTP_204_NO_CONTENT)
async def logout_view(
        request: LogoutRequest,
        current_user: dict = Depends(get_user_me)
):
    """Выход (добавление токена в blacklist)"""
    return await logout(request, current_user)
