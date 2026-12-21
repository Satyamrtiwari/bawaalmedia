import argparse
import asyncio
import getpass
import sys

from sqlalchemy import func, select

from app.core.database import get_engine, get_session_factory
from app.core.security import hash_password
from app.models.lead import User


async def _create_admin(name: str, email: str, password: str, role: str) -> int:
    normalized = email.strip().lower()
    session_factory = get_session_factory()
    async with session_factory() as session:
        existing = (
            await session.execute(
                select(User).where(func.lower(User.email) == normalized)
            )
        ).scalar_one_or_none()
        if existing is not None:
            print(f"ERROR: A user with email '{normalized}' already exists.")
            return 1

        user = User(
            name=name.strip(),
            email=normalized,
            password_hash=hash_password(password),
            role=role,
            is_active=True,
        )
        session.add(user)
        await session.commit()
        await session.refresh(user)
        print(f"SUCCESS: Created {user.role} user #{user.id} <{user.email}>.")
    await get_engine().dispose()
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Create an admin (or team) account locally.")
    parser.add_argument("--email", required=False, help="User email address")
    parser.add_argument("--name", required=False, default="Admin", help="Display name")
    parser.add_argument(
        "--role",
        choices=["admin", "team"],
        default="admin",
        help="User role (default: admin)",
    )
    args = parser.parse_args()

    email = args.email or input("Admin email: ").strip()
    name = args.name or input("Display name [Admin]: ").strip() or "Admin"
    password = getpass.getpass("Password (min 10 chars): ")
    if len(password) < 10:
        print("ERROR: Password must be at least 10 characters long.")
        return 1
    confirm = getpass.getpass("Confirm password: ")
    if password != confirm:
        print("ERROR: Passwords do not match.")
        return 1

    return asyncio.run(_create_admin(name, email, password, args.role))


if __name__ == "__main__":
    sys.exit(main())
