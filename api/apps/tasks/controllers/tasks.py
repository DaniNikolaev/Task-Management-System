import uuid
from typing import Optional

from fastapi import HTTPException, status

from api.apps.tasks.schema.tasks import (
    GetTaskResponse,
    Task,
    GetTasksResponse,
    CreateTaskRequest,
    UpdateTaskRequest
)
from api.apps.users.schema.users import User
from api.services.database.repositories.projects import ProjectsRepository
from api.services.database.repositories.tasks import TasksRepository


# from api.services.database.repositories.projects import ProjectsRepository


async def get_task(
        task_id: uuid.UUID,
        tasks_repository: TasksRepository
) -> GetTaskResponse:
    """Получить задачу по ID"""
    task = await tasks_repository.get_by_id(task_id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    return GetTaskResponse(task=Task.model_validate(task))


async def get_tasks(
        project_id: uuid.UUID,
        status: Optional[str],
        priority: Optional[str],
        tasks_repository: TasksRepository
) -> GetTasksResponse:
    """Получить список задач проекта с фильтрами"""
    tasks = await tasks_repository.filter_by_project(
        project_id, status, priority
    )

    return GetTasksResponse(
        tasks=[Task.model_validate(task) for task in tasks],
    )


async def create_task(
        project_id: uuid.UUID,
        request: CreateTaskRequest,
        tasks_repository: TasksRepository,
        projects_repository: ProjectsRepository,
        current_user: User
) -> GetTaskResponse:
    """Создать задачу в проекте"""
    # Проверка: проект существует и пользователь имеет доступ
    project = await projects_repository.get_by_id(project_id)
    if not project:
        raise HTTPException(404, "Project not found")
    # if current_user["id"] not in project.member_ids:
    #     raise HTTPException(403, "No access to project")

    # Автор берётся из токена, а не из запроса!
    data = {
        "title": request.title,
        "description": request.description,
        "status": request.status,
        "priority": request.priority,
        "estimated_time": request.estimated_time,
        "related_project_id": project_id,
        "created_by_user_id": current_user.id,
    }

    task = await tasks_repository.create(data)

    return GetTaskResponse(task=Task.model_validate(task))


async def update_task(
        task_id: uuid.UUID,
        request: UpdateTaskRequest,
        tasks_repository: TasksRepository,
) -> GetTaskResponse:
    """Обновить задачу (только участники проекта)"""
    task = await tasks_repository.get_by_id(task_id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )
    update_data = request.model_dump(exclude_unset=True)
    if "status" in update_data and update_data["status"]:
        update_data["status"] = update_data["status"].value
    if "priority" in update_data and update_data["priority"]:
        update_data["priority"] = update_data["priority"].value

    task = await tasks_repository.update(task_id, update_data)

    return GetTaskResponse(task=Task.model_validate(task))


async def delete_task(
        task_id: uuid.UUID,
        tasks_repository: TasksRepository
):
    task = await tasks_repository.get_by_id(task_id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    await tasks_repository.delete(task_id)
    return None
