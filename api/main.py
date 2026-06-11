from fastapi import FastAPI
from starlette.staticfiles import StaticFiles

from api.apps.attachments.api import attachments_app_router
from api.apps.comments.api import comments_router
from api.apps.projects.api import projects_app_router
from api.apps.tasks.api import tasks_router
from api.apps.users.api import users_app_router
from api.utils.clients.database.engine import create_database

app = FastAPI(title="Task Management API")

app.mount("/static", StaticFiles(directory="storage"), name="static")

app.include_router(users_app_router, prefix="/api/v1")
app.include_router(attachments_app_router, prefix="/api/v1")
app.include_router(projects_app_router, prefix="/api/v1")
app.include_router(tasks_router, prefix="/api/v1")
app.include_router(comments_router, prefix="/api/v1")


@app.on_event("startup")
async def startup_event():
    await create_database()
