from collections.abc import Callable
from typing import Annotated, TypeVar

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.task import Task
from app.schemas.task import (
    MessageResponse,
    TaskCreate,
    TaskListResponse,
    TaskMutationResponse,
    TaskRead,
    TaskStatus,
    TaskStatusUpdate,
    TaskUpdate,
)
from app.services import tasks as task_service

router = APIRouter(dependencies=[Depends(get_current_user)])
Result = TypeVar("Result")


def _run_write(db: Session, operation: Callable[[], Result]) -> Result:
    try:
        return operation()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Task violates a database constraint",
        ) from exc


def _require_task(db: Session, task_id: int) -> Task:
    task = task_service.get_task(db, task_id)
    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found",
        )
    return task


def _require_assignee(db: Session, assignee_id: int) -> None:
    if not task_service.assignee_exists(db, assignee_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Assignee not found",
        )


@router.get("", response_model=TaskListResponse)
def list_tasks(
    db: Session = Depends(get_db),
    status_filter: Annotated[TaskStatus | None, Query(alias="status")] = None,
    assignee_id: Annotated[int | None, Query(ge=1)] = None,
    search: Annotated[str | None, Query(min_length=1, max_length=200)] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    limit: Annotated[int, Query(ge=1, le=100)] = 10,
) -> TaskListResponse:
    items, total = task_service.get_tasks(
        db,
        status=status_filter,
        assignee_id=assignee_id,
        search=search.strip() if search else None,
        page=page,
        limit=limit,
    )
    return TaskListResponse(
        items=[TaskRead.model_validate(task) for task in items],
        total=total,
        page=page,
        limit=limit,
        total_pages=(total + limit - 1) // limit,
    )


@router.get("/{task_id}", response_model=TaskRead)
def read_task(task_id: int, db: Session = Depends(get_db)) -> Task:
    return _require_task(db, task_id)


@router.post(
    "",
    response_model=TaskMutationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_task(
    payload: TaskCreate,
    db: Session = Depends(get_db),
) -> TaskMutationResponse:
    _require_assignee(db, payload.assignee_id)
    task = _run_write(
        db,
        lambda: task_service.create_task(db, Task(**payload.model_dump())),
    )
    return TaskMutationResponse(
        message="Task created successfully",
        data=TaskRead.model_validate(task),
    )


@router.put("/{task_id}", response_model=TaskMutationResponse)
def update_task(
    task_id: int,
    payload: TaskUpdate,
    db: Session = Depends(get_db),
) -> TaskMutationResponse:
    task = _require_task(db, task_id)
    _require_assignee(db, payload.assignee_id)
    updated_task = _run_write(
        db,
        lambda: task_service.update_task(db, task, payload.model_dump()),
    )
    return TaskMutationResponse(
        message="Task updated successfully",
        data=TaskRead.model_validate(updated_task),
    )


@router.patch("/{task_id}/status", response_model=TaskMutationResponse)
def update_task_status(
    task_id: int,
    payload: TaskStatusUpdate,
    db: Session = Depends(get_db),
) -> TaskMutationResponse:
    task = _require_task(db, task_id)
    updated_task = _run_write(
        db,
        lambda: task_service.update_task(db, task, {"status": payload.status}),
    )
    return TaskMutationResponse(
        message="Task status updated successfully",
        data=TaskRead.model_validate(updated_task),
    )


@router.delete("/{task_id}", response_model=MessageResponse)
def delete_task(task_id: int, db: Session = Depends(get_db)) -> MessageResponse:
    task = _require_task(db, task_id)
    _run_write(db, lambda: task_service.delete_task(db, task))
    return MessageResponse(message="Task deleted successfully")
