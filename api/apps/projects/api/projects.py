import uuid
from typing import Annotated, Optional

from fastapi import APIRouter, Depends, Query, Path, status

from api.apps.projects.controllers.projects import (
    get_projects,
    get_project,
    create_project,
    update_project,
    delete_project
)
from api.apps.projects.schema.projects import (
    GetProjectsResponse,
    GetProjectResponse,
    CreateProjectRequest,
    UpdateProjectRequest
)
from api.apps.tasks.controllers.tasks import get_tasks, create_task
from api.apps.tasks.schema.tasks import GetTasksResponse, GetTaskResponse, CreateTaskRequest
from api.apps.users.controllers.authentication import get_user_me
from api.apps.users.schema.users import User
from api.services.database.repositories.projects import ProjectsRepository, get_projects_repository
from api.services.database.repositories.tasks import TasksRepository, get_tasks_repository
from api.utils.routes import APIRoutes

projects_router = APIRouter(
    prefix=APIRoutes.PROJECTS,
    tags=[APIRoutes.PROJECTS.as_tag()]
)


@projects_router.get(
    '',
    dependencies=[Depends(get_user_me)],
    response_model=GetProjectsResponse
)
async def get_projects_view(
        projects_repository: Annotated[ProjectsRepository, Depends(get_projects_repository)] = None,
        current_user: User = Depends(get_user_me)
):
    """Получить список проектов пользователя"""
    return await get_projects(projects_repository, current_user)


@projects_router.get(
    '/{project_id}',
    dependencies=[Depends(get_user_me)],
    response_model=GetProjectResponse
)
async def get_project_view(
        project_id: Annotated[uuid.UUID, Path(description="ID проекта")],
        projects_repository: Annotated[ProjectsRepository, Depends(get_projects_repository)]
):
    """Получить проект по ID"""
    return await get_project(project_id, projects_repository)


@projects_router.post(
    '',
    dependencies=[Depends(get_user_me)],
    response_model=GetProjectResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_project_view(
        request: CreateProjectRequest,
        projects_repository: Annotated[ProjectsRepository, Depends(get_projects_repository)],
        current_user: User = Depends(get_user_me)
):
    """Создать проект"""
    return await create_project(request, projects_repository, current_user)


@projects_router.patch(
    '/{project_id}',
    dependencies=[Depends(get_user_me)],
    response_model=GetProjectResponse
)
async def update_project_view(
        project_id: Annotated[uuid.UUID, Path(description="ID проекта")],
        request: UpdateProjectRequest,
        projects_repository: Annotated[ProjectsRepository, Depends(get_projects_repository)],
        current_user: User = Depends(get_user_me)
):
    """Обновить проект"""
    return await update_project(project_id, request, projects_repository, current_user)


@projects_router.delete(
    '/{project_id}',
    dependencies=[Depends(get_user_me)],
    status_code=status.HTTP_204_NO_CONTENT
)
async def delete_project_view(
        project_id: Annotated[uuid.UUID, Path(description="ID проекта")],
        projects_repository: Annotated[ProjectsRepository, Depends(get_projects_repository)],
        current_user: User = Depends(get_user_me)
):
    """Удалить проект"""
    return await delete_project(project_id, projects_repository, current_user)


@projects_router.get(
    '/{project_id}/tasks',
    dependencies=[Depends(get_user_me)],
    response_model=GetTasksResponse
)
async def get_tasks_view(
        project_id: Annotated[uuid.UUID, Path(description="ID проекта")],
        status: Annotated[Optional[str], Query(description="Фильтр по статусу")] = None,
        priority: Annotated[Optional[str], Query(description="Фильтр по приоритету")] = None,
        tasks_repository: Annotated[TasksRepository, Depends(get_tasks_repository)] = None
):
    """Получить список задач проекта"""
    return await get_tasks(project_id, status, priority, tasks_repository)


@projects_router.post(
    '/{project_id}/tasks',
    dependencies=[Depends(get_user_me)],
    response_model=GetTaskResponse,
    status_code=status.HTTP_201_CREATED
)
async def create_task_view(
        project_id: Annotated[uuid.UUID, Path(description="ID проекта")],
        request: CreateTaskRequest,
        tasks_repository: Annotated[TasksRepository, Depends(get_tasks_repository)],
        projects_repository: Annotated[ProjectsRepository, Depends(get_projects_repository)],
        current_user: User = Depends(get_user_me)
):
    """Создать задачу в проекте"""
    return await create_task(project_id, request, tasks_repository, projects_repository, current_user)
