from collections import deque
from threading import Lock
import time

from fastapi import Request

from app.core.errors import AppError


class InMemoryRateLimiter:
    """Sliding-window per-IP rate limiter."""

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


def extract_client_ip(request: Request, trust_proxy_headers: bool) -> str:
    if trust_proxy_headers:
        forwarded_for = request.headers.get("x-forwarded-for", "")
        if forwarded_for:
            first = forwarded_for.split(",")[0].strip()
            if first:
                return first
    if request.client and request.client.host:
        return request.client.host
    return "unknown"
