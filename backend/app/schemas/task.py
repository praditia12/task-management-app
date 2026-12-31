from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from app.schemas.user import UserSummary

TaskStatus = Literal["todo", "in_progress", "done"]
TaskTitle = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=200),
]


class TaskCreate(BaseModel):
    title: TaskTitle
    description: str | None = None
    status: TaskStatus
    deadline: date
    assignee_id: int = Field(gt=0)


class TaskUpdate(BaseModel):
    title: TaskTitle
    description: str | None = None
    status: TaskStatus
    deadline: date
    assignee_id: int = Field(gt=0)


class TaskStatusUpdate(BaseModel):
    status: TaskStatus


class TaskRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str | None
    status: TaskStatus
    deadline: date
    assignee: UserSummary
    created_at: datetime
    updated_at: datetime


class TaskListResponse(BaseModel):
    items: list[TaskRead]
    total: int
    page: int
    limit: int
    total_pages: int


class TaskMutationResponse(BaseModel):
    message: str
    data: TaskRead


class MessageResponse(BaseModel):
    message: str
