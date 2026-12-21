from functools import lru_cache
from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_env: str = Field(default="development")
    log_level: str = Field(default="INFO")
    database_url: str = Field(default="sqlite+aiosqlite:///./bawaal.db")
    cors_origins: str = Field(default="http://localhost:3000")
    frontend_origin: str = Field(default="http://localhost:3000")
    admin_api_key: str = Field(default="")

    # First admin bootstrap (Argon2 hash ONLY — never a plain password)
    bootstrap_admin_email: str = Field(default="")
    bootstrap_admin_password_hash: str = Field(default="")
    bootstrap_admin_name: str = Field(default="Admin")

    # Session cookie configuration
    session_cookie_name: str = Field(default="bawaal_session")
    cookie_secure: bool = Field(default=False)

    # Notification email settings
    lead_notify_email: str = Field(default="dev@bawaalmedia.com")
    resend_api_key: str = Field(default="")
    resend_from: str = Field(default="Bawaal Media <onboarding@resend.dev>")
    smtp_host: str = Field(default="")
    smtp_port: int = Field(default=587)
    smtp_username: str = Field(default="")
    smtp_password: str = Field(default="")
    smtp_from: str = Field(default="no-reply@bawaalmedia.com")
    smtp_use_tls: bool = Field(default=True)

    # Rate limits & proxy hops
    rate_limit_max: int = Field(
        default=5,
        ge=1,
        validation_alias=AliasChoices("RATE_LIMIT_MAX", "RATE_LIMIT_MAX_REQUESTS"),
    )
    rate_limit_window_seconds: int = Field(default=600, ge=1)
    login_rate_limit_max: int = Field(default=5, ge=1)
    login_rate_limit_window_seconds: int = Field(default=900, ge=1)
    trusted_proxy_hops: int = Field(default=0, ge=0)
    trust_proxy_headers: bool = Field(default=False)
    max_body_bytes: int = Field(default=32768, ge=1024)

    @property
    def effective_trusted_proxy_hops(self) -> int:
        if self.trusted_proxy_hops > 0:
            return self.trusted_proxy_hops
        # Backwards compatibility if only TRUST_PROXY_HEADERS=true was set
        return 1 if self.trust_proxy_headers else 0

    @property
    def cors_origins_list(self) -> list[str]:
        return [
            origin.strip().rstrip("/")
            for origin in self.cors_origins.split(",")
            if origin.strip()
        ]

    @property
    def allowed_csrf_origins(self) -> set[str]:
        origins = set(self.cors_origins_list)
        if self.frontend_origin.strip():
            origins.add(self.frontend_origin.strip().rstrip("/"))
        return origins

    @property
    def lead_notify_emails(self) -> list[str]:
        return [
            addr.strip()
            for addr in self.lead_notify_email.split(",")
            if addr.strip()
        ]


@lru_cache
def get_settings() -> Settings:
    return Settings()
