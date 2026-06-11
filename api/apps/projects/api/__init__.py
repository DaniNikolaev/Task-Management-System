from fastapi import APIRouter

from api.apps.projects.api.projects import projects_router

projects_app_router = APIRouter()
projects_app_router.include_router(projects_router)
