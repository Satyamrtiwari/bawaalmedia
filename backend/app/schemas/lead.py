from datetime import datetime
import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

ServiceId = Literal[
    "strategy-planning",
    "social-media-management",
    "content-creation",
    "design-branding",
    "video-production",
    "website-design-development",
    "performance-marketing",
    "digital-growth-analytics",
]

ALLOWED_SERVICE_IDS: tuple[ServiceId, ...] = (
    "strategy-planning",
    "social-media-management",
    "content-creation",
    "design-branding",
    "video-production",
    "website-design-development",
    "performance-marketing",
    "digital-growth-analytics",
)

_PHONE_PATTERN = re.compile(r"^[+\d\s().-]{7,25}$")


class LeadCreate(BaseModel):
    """Pydantic v2 schema matching frontend Zod validation rules."""

    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr = Field(..., max_length=254)
    phone: str | None = Field(default=None, max_length=25)
    company: str | None = Field(default=None, max_length=120)
    services: list[ServiceId] = Field(..., min_length=1, max_length=8)
    message: str = Field(..., min_length=10, max_length=2000)
    website: str | None = Field(default="", max_length=200)

    @field_validator("email")
    @classmethod
    def validate_email_length(cls, value: EmailStr) -> EmailStr:
        if len(str(value)) > 254:
            raise ValueError("Email address is too long.")
        return value

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str | None) -> str | None:
        if value is None or value == "":
            return None
        if not _PHONE_PATTERN.fullmatch(value):
            raise ValueError(
                "Enter a valid phone number (7–25 characters) or leave blank."
            )
        return value

    @field_validator("company")
    @classmethod
    def normalize_company(cls, value: str | None) -> str | None:
        if value is None or value == "":
            return None
        return value

    @field_validator("services")
    @classmethod
    def deduplicate_services(cls, value: list[ServiceId]) -> list[ServiceId]:
        seen: set[ServiceId] = set()
        unique: list[ServiceId] = []
        for item in value:
            if item not in seen:
                seen.add(item)
                unique.append(item)
        if not unique:
            raise ValueError("Pick at least one service you want Bawaal on.")
        return unique


class LeadCreateResponse(BaseModel):
    ok: bool = True
    message: str = "Message received."


class LeadRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    phone: str | None
    company: str | None
    services: list[str]
    message: str
    created_at: datetime


class LeadListResponse(BaseModel):
    items: list[LeadRead]
    total: int
    page: int
    page_size: int
    total_pages: int
