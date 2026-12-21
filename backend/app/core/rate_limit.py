from collections import deque
from threading import Lock
import time

from fastapi import Request

from app.core.errors import AppError


class InMemoryRateLimiter:
    """Sliding-window per-IP rate limiter for public endpoints."""

    def __init__(
        self,
        max_requests: int = 5,
        window_seconds: int = 600,
        max_tracked_ips: int = 10000,
    ) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.max_tracked_ips = max_tracked_ips
        self._hits: dict[str, deque[float]] = {}
        self._lock = Lock()

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()

    def configure(self, max_requests: int, window_seconds: int) -> None:
        with self._lock:
            self.max_requests = max_requests
            self.window_seconds = window_seconds

    def check(self, key: str) -> None:
        now = time.monotonic()
        cutoff = now - self.window_seconds

        with self._lock:
            if len(self._hits) >= self.max_tracked_ips and key not in self._hits:
                stale_keys = [
                    k for k, q in self._hits.items() if not q or q[-1] <= cutoff
                ]
                for stale in stale_keys:
                    del self._hits[stale]

            bucket = self._hits.setdefault(key, deque())
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()

            if len(bucket) >= self.max_requests:
                retry_after = max(1, int(bucket[0] + self.window_seconds - now) + 1)
                raise AppError(
                    status_code=429,
                    code="rate_limit_exceeded",
                    message="Too many requests, try again later.",
                    headers={"Retry-After": str(retry_after)},
                )

            bucket.append(now)


def extract_client_ip(request: Request, trusted_proxy_hops: int | bool = 0) -> str:
    """Extract client IP safely without trusting spoofed leading X-Forwarded-For values.

    - trusted_proxy_hops == 0: ignore X-Forwarded-For, use request.client.host.
    - trusted_proxy_hops == N: pick the N-th IP from the RIGHT of X-Forwarded-For
      (e.g. N=1 directly behind Render, N=2 behind Vercel proxy -> Render).
      If fewer than N hops are present, fall back to request.client.host.
    """
    hops_count = int(trusted_proxy_hops) if not isinstance(trusted_proxy_hops, bool) else (1 if trusted_proxy_hops else 0)
    direct_host = request.client.host if (request.client and request.client.host) else "unknown"

    if hops_count <= 0:
        return direct_host

    forwarded_for = request.headers.get("x-forwarded-for", "")
    if not forwarded_for:
        return direct_host

    hops = [part.strip() for part in forwarded_for.split(",") if part.strip()]
    if len(hops) >= hops_count:
        return hops[-hops_count]

    return direct_host
