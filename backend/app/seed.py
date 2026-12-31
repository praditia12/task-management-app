import os

from sqlalchemy import select

from app.core.security import hash_password
from app.database import SessionLocal
from app.models.user import User


def seed_users() -> None:
    accounts = (
        (
            "SEED_ADMIN_NAME",
            "SEED_ADMIN_EMAIL",
            "SEED_ADMIN_PASSWORD",
            "Administrator",
            "admin",
        ),
        (
            "SEED_USER_NAME",
            "SEED_USER_EMAIL",
            "SEED_USER_PASSWORD",
            "John Doe",
            "user",
        ),
    )

    configured_accounts = []
    for name_key, email_key, password_key, default_name, role in accounts:
        email = os.getenv(email_key, "").strip().lower()
        password = os.getenv(password_key, "")
        if not email or not password:
            raise RuntimeError(
                f"Set {email_key} and {password_key} in backend/.env before seeding."
            )
        configured_accounts.append(
            (
                os.getenv(name_key, default_name).strip() or default_name,
                email,
                password,
                role,
            )
        )

    created_count = 0
    with SessionLocal.begin() as db:
        for name, email, password, role in configured_accounts:
            existing_user = db.scalar(select(User).where(User.email == email))
            if existing_user is not None:
                continue
            db.add(
                User(
                    name=name,
                    email=email,
                    password_hash=hash_password(password),
                    role=role,
                )
            )
            created_count += 1

    print(f"Seed complete. Created {created_count} user(s).")


if __name__ == "__main__":
    seed_users()
