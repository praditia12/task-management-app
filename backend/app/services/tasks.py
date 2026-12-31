from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.models.task import Task
from app.models.user import User
from app.schemas.task import TaskStatus


def get_tasks(
    db: Session,
    *,
    status: TaskStatus | None,
    assignee_id: int | None,
    search: str | None,
    page: int,
    limit: int,
) -> tuple[list[Task], int]:
    conditions = []
    if status is not None:
        conditions.append(Task.status == status)
    if assignee_id is not None:
        conditions.append(Task.assignee_id == assignee_id)
    if search:
        conditions.append(Task.title.ilike(f"%{search}%"))

    total = db.scalar(
        select(func.count()).select_from(Task).where(*conditions)
    ) or 0
    tasks = db.scalars(
        select(Task)
        .options(joinedload(Task.assignee))
        .where(*conditions)
        .order_by(Task.id)
        .offset((page - 1) * limit)
        .limit(limit)
    ).all()
    return list(tasks), total


def get_task(db: Session, task_id: int) -> Task | None:
    return db.scalar(
        select(Task)
        .options(joinedload(Task.assignee))
        .where(Task.id == task_id)
    )


def assignee_exists(db: Session, assignee_id: int) -> bool:
    return db.scalar(select(User.id).where(User.id == assignee_id)) is not None


def _reload_task(db: Session, task_id: int) -> Task:
    task = get_task(db, task_id)
    if task is None:
        raise RuntimeError("Persisted task could not be reloaded.")
    return task


def create_task(db: Session, task: Task) -> Task:
    db.add(task)
    db.commit()
    return _reload_task(db, task.id)


def update_task(db: Session, task: Task, changes: dict[str, object]) -> Task:
    for field, value in changes.items():
        setattr(task, field, value)
    db.commit()
    return _reload_task(db, task.id)


def delete_task(db: Session, task: Task) -> None:
    db.delete(task)
    db.commit()
