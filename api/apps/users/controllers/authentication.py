from datetime import timedelta, datetime
from typing import Optional

import jwt
from fastapi import HTTPException, status, Depends
from fastapi.security import OAuth2PasswordBearer
from passlib.context import CryptContext

from api.apps.users.schema.authentication import (
    TokenData,
    Token,
    LoginRequest,
    LoginResponse,
    RefreshRequest,
    LogoutRequest
)
from api.apps.users.schema.users import User
from api.config import settings
from api.services.database.repositories.users import UsersRepository, get_users_repository

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/authentication/token")
password_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# In-memory blacklist (в продакшене использовать Redis)
token_blacklist = set()


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Создать access токен"""
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(seconds=settings.jwt_access_token_expire))
    to_encode.update({"exp": expire, "type": "access"})

    return jwt.encode(
        to_encode,
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm
    )


def create_refresh_token(data: dict) -> str:
    """Создать refresh токен"""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(seconds=settings.jwt_refresh_token_expire)
    to_encode.update({"exp": expire, "type": "refresh"})

    return jwt.encode(
        to_encode,
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm
    )


def verify_token(token: str, token_type: str = "access") -> Optional[TokenData]:
    """Проверить токен"""
    if token in token_blacklist:
        return None

    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm]
        )

        # Проверка типа токена
        if payload.get("type") != token_type:
            return None

        # Проверка срока действия (JWT exp)
        exp = payload.get("exp")
        if exp and datetime.utcnow() > datetime.fromtimestamp(exp):
            return None

        user_id = payload.get("sub") or payload.get("user_id")
        if not user_id:
            return None

        return TokenData(user_id=user_id, expire=datetime.fromtimestamp(exp))

    except jwt.ExpiredSignatureError:
        return None
    except jwt.PyJWTError:
        return None


async def login(
        request: LoginRequest,
        users_repository: UsersRepository
) -> LoginResponse:
    """Вход пользователя"""
    # Проверка учетных данных
    user = await users_repository.verify_user(
        email=request.email,
        password=request.password
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Bearer"}
        )

    # Проверка активности аккаунта
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated"
        )

    # Создание токенов
    token_data = {"sub": str(user.id), "user_id": str(user.id)}
    access_token = create_access_token(token_data)
    refresh_token = create_refresh_token(token_data)

    return LoginResponse(
        token=Token(
            tokenType="bearer",
            accessToken=access_token,
            refreshToken=refresh_token
        )
    )


async def refresh(
        request: RefreshRequest,
        users_repository: UsersRepository
) -> LoginResponse:
    """Обновление токенов с ротацией refresh токена"""
    # Проверка refresh токена
    data = verify_token(request.refreshToken, token_type="refresh")

    if not data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
            headers={"WWW-Authenticate": "Bearer"}
        )

    # Проверка, что пользователь существует и активен
    user = await users_repository.get_by_id(data.user_id)
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or deactivated"
        )

    # Добавляем старый refresh токен в blacklist
    token_blacklist.add(request.refreshToken)

    # Создаём новую пару токенов (ротация)
    token_data = {"sub": str(user.id), "user_id": str(user.id)}
    new_access_token = create_access_token(token_data)
    new_refresh_token = create_refresh_token(token_data)

    return LoginResponse(
        token=Token(
            tokenType="bearer",
            accessToken=new_access_token,
            refreshToken=new_refresh_token
        )
    )


async def logout(
        request: LogoutRequest,
        current_user: dict
):
    """Выход (добавление токенов в blacklist)"""
    # Добавляем access токен в blacklist
    if request.accessToken:
        token_blacklist.add(request.accessToken)

    # Опционально: добавляем refresh токен
    if request.refreshToken:
        token_blacklist.add(request.refreshToken)

    return None


async def get_user_me(
        token: str = Depends(oauth2_scheme),
        users_repository: UsersRepository = Depends(get_users_repository),
) -> User:
    """Получить текущего пользователя из токена"""
    data = verify_token(token, token_type="access")

    if not data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"}
        )

    user = await users_repository.get_by_id(data.user_id)

    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or deactivated"
        )

    return User.model_validate(user)
