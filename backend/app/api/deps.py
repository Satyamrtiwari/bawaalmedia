from fastapi import Depends

from app.core.config import Settings, get_settings
from app.core.rate_limit import InMemoryRateLimiter

_settings = get_settings()
leads_rate_limiter = InMemoryRateLimiter(
    max_requests=_settings.rate_limit_max,
    window_seconds=_settings.rate_limit_window_seconds,
)


def get_leads_rate_limiter(
    settings: Settings = Depends(get_settings),
) -> InMemoryRateLimiter:
    leads_rate_limiter.configure(
        settings.rate_limit_max,
        settings.rate_limit_window_seconds,
    )
    return leads_rate_limiter
