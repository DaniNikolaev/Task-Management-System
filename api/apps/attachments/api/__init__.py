from fastapi import APIRouter

from api.apps.attachments.api.attachments import attachments_router

attachments_app_router = APIRouter()
attachments_app_router.include_router(attachments_router)
