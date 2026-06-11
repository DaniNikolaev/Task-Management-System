from fastapi import APIRouter

from api.apps.comments.api.comments import comments_router

comments_app_router = APIRouter()
comments_app_router.include_router(comments_router)
