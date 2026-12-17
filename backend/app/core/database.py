from collections.abc import AsyncGenerator
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import get_settings


def normalize_database_url(raw_url: str) -> tuple[str, dict[str, Any]]:
    """Normalize SQLite and PostgreSQL (including Neon) URLs for async SQLAlchemy."""
    url = raw_url.strip()
    connect_args: dict[str, Any] = {}

    if url.startswith("postgres://"):
        url = "postgresql+asyncpg://" + url[len("postgres://") :]
    elif url.startswith("postgresql://"):
        url = "postgresql+asyncpg://" + url[len("postgresql://") :]

    if url.startswith("sqlite"):
        connect_args["check_same_thread"] = False
        return url, connect_args

    if url.startswith("postgresql+asyncpg://"):
        parts = urlsplit(url)
        query_items = parse_qsl(parts.query, keep_blank_values=True)
        filtered: list[tuple[str, str]] = []
        require_ssl = False

        for key, value in query_items:
            lower = key.lower()
            if lower == "sslmode":
                if value.lower() in {"require", "verify-ca", "verify-full"}:
                    require_ssl = True
            elif lower == "ssl":
                if value.lower() in {"true", "1", "require"}:
                    require_ssl = True
            elif lower == "channel_binding":
                # asyncpg handles channel binding internally and rejects this keyword
                continue
            else:
                filtered.append((key, value))

        if require_ssl:
            connect_args["ssl"] = "require"

        clean_query = urlencode(filtered)
        url = urlunsplit(
            (parts.scheme, parts.netloc, parts.path, clean_query, parts.fragment)
        )

    return url, connect_args


def create_engine_and_sessionmaker(
    raw_url: str,
) -> tuple[AsyncEngine, async_sessionmaker[AsyncSession]]:
    url, connect_args = normalize_database_url(raw_url)
    engine = create_async_engine(
        url,
        connect_args=connect_args,
        pool_pre_ping=not url.startswith("sqlite"),
    )
    session_factory = async_sessionmaker(
        bind=engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autoflush=False,
    )
    return engine, session_factory


_engine, _session_factory = create_engine_and_sessionmaker(
    get_settings().database_url
)


def get_engine() -> AsyncEngine:
    return _engine


def get_session_factory() -> async_sessionmaker[AsyncSession]:
    return _session_factory


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Provide a scoped async SQLAlchemy session."""
    async with _session_factory() as session:
        yield session
