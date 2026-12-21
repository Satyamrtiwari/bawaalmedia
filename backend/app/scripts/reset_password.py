import argparse
import asyncio
import getpass
import sys

from sqlalchemy import delete, func, select

from app.core.database import get_engine, get_session_factory
from app.core.security import hash_password
from app.models.lead import User, UserSession


async def _reset_password(email: str, new_password: str) -> int:
    normalized = email.strip().lower()
    session_factory = get_session_factory()
    async with session_factory() as session:
        user = (
            await session.execute(
                select(User).where(func.lower(User.email) == normalized)
            )
        ).scalar_one_or_none()
        if user is None:
            print(f"ERROR: No user found with email '{normalized}'.")
            return 1

        user.password_hash = hash_password(new_password)
        await session.execute(delete(UserSession).where(UserSession.user_id == user.id))
        await session.commit()
        print(f"SUCCESS: Reset password and revoked sessions for <{user.email}>.")
    await get_engine().dispose()
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Reset a user's password and revoke all their active sessions."
    )
    parser.add_argument("--email", required=False, help="User email address")
    args = parser.parse_args()

    email = args.email or input("User email: ").strip()
    new_password = getpass.getpass("New password (min 10 chars): ")
    if len(new_password) < 10:
        print("ERROR: Password must be at least 10 characters long.")
        return 1
    confirm = getpass.getpass("Confirm new password: ")
    if new_password != confirm:
        print("ERROR: Passwords do not match.")
        return 1

    return asyncio.run(_reset_password(email, new_password))


if __name__ == "__main__":
    sys.exit(main())
