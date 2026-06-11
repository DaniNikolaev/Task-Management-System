from fastapi import APIRouter

from api.apps.tasks.api.tasks import tasks_router

tasks_app_router = APIRouter()
tasks_app_router.include_router(tasks_router)
