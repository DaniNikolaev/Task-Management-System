from enum import Enum


class APIRoutes(str, Enum):
    USERS = '/users'
    ATTACHMENTS = '/attachments'
    PROJECTS = '/projects'
    TASKS = '/tasks'
    COMMENTS = '/comments'
    AUTHENTICATION = '/authentication'

    def as_tag(self) -> str:
        return self[1:]
