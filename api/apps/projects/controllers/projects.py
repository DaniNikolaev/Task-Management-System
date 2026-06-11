import uuid

from fastapi import HTTPException, status

from api.apps.projects.schema.projects import (
    GetProjectResponse,
    Project,
    GetProjectsResponse,
    CreateProjectRequest,
    UpdateProjectRequest
)
from api.apps.users.schema.users import User
from api.services.database.repositories.projects import ProjectsRepository


async def get_project(
        project_id: uuid.UUID,
        projects_repository: ProjectsRepository
) -> GetProjectResponse:
    """Получить проект по ID"""
    project = await projects_repository.get_by_id(project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )

    return GetProjectResponse(project=Project.model_validate(project))


async def get_projects(
        projects_repository: ProjectsRepository,
        current_user: User
) -> GetProjectsResponse:
    """Получить список проектов пользователя"""
    projects = await projects_repository.filter_by_user(
        current_user.id
    )

    return GetProjectsResponse(
        projects=[Project.model_validate(project) for project in projects],
    )


async def create_project(
        request: CreateProjectRequest,
        projects_repository: ProjectsRepository,
        current_user: User
) -> GetProjectResponse:
    """Создать проект"""
    # Владелец берётся из токена, а не из запроса!
    data = {
        "title": request.title,
        "description": request.description,
        "owner_user_id": current_user.id
    }

    project = await projects_repository.create(data)

    return GetProjectResponse(project=Project.model_validate(project))


async def update_project(
        project_id: uuid.UUID,
        request: UpdateProjectRequest,
        projects_repository: ProjectsRepository,
        current_user: User
) -> GetProjectResponse:
    """Обновить проект (только владелец)"""
    project = await projects_repository.get_by_id(project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )

    # Проверка прав: только владелец может обновлять
    if project.owner_user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only project owner can update"
        )

    # Обновление данных (только установленные поля)
    update_data = request.model_dump(exclude_unset=True)

    project = await projects_repository.update(project_id, update_data)

    return GetProjectResponse(project=Project.model_validate(project))


async def delete_project(
        project_id: uuid.UUID,
        projects_repository: ProjectsRepository,
        current_user: User
):
    """Удалить проект (каскад удалит задачи, вложения, комментарии)"""
    project = await projects_repository.get_by_id(project_id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )

    # Проверка прав: только владелец может удалять
    if project.owner_user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only project owner can delete"
        )

    # Каскадное удаление через SQLAlchemy
    await projects_repository.delete(project_id)
    return None
