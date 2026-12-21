from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.core.constants import (
    ASSIGNABLE_TEAM_MEMBERS,
    LeadStatus,
    UserRole,
)


class LoginRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    email: EmailStr = Field(..., max_length=254)
    password: str = Field(..., min_length=1, max_length=256)


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    role: UserRole
    is_active: bool
    created_at: datetime
    last_login_at: datetime | None = None


class ChangePasswordRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    current_password: str = Field(..., min_length=1, max_length=256)
    new_password: str = Field(..., min_length=10, max_length=256)


class LeadNoteCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    body: str = Field(..., min_length=1, max_length=2000)


class LeadNoteRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    lead_id: int
    author_user_id: int | None
    author_name: str
    body: str
    created_at: datetime


class AuditLogRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    actor_user_id: int | None
    actor_name: str
    action: str
    target_type: str
    target_id: int | None
    detail: str | None
    created_at: datetime


class AdminLeadSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    phone: str | None
    company: str | None
    services: list[str]
    message: str
    status: LeadStatus
    is_read: bool
    is_archived: bool
    archived_at: datetime | None
    assigned_to: str | None
    created_at: datetime
    updated_at: datetime


class AdminLeadDetail(AdminLeadSummary):
    notes: list[LeadNoteRead] = Field(default_factory=list)
    activity: list[AuditLogRead] = Field(default_factory=list)


class AdminLeadPatch(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    status: LeadStatus | None = None
    is_read: bool | None = None
    is_archived: bool | None = None
    assigned_to: str | None = None

    @field_validator("assigned_to")
    @classmethod
    def validate_assignee(cls, value: str | None) -> str | None:
        if value is None or value == "":
            return None
        if value not in ASSIGNABLE_TEAM_MEMBERS:
            raise ValueError(
                f"Assignee must be one of: {', '.join(ASSIGNABLE_TEAM_MEMBERS)}"
            )
        return value


class ServiceCountItem(BaseModel):
    service: str
    count: int


class DailyLeadCountItem(BaseModel):
    date: str
    count: int


class AdminDashboardStats(BaseModel):
    total: int
    unread: int
    new_today: int
    new_this_week: int
    archived: int
    by_status: dict[str, int]
    top_services: list[ServiceCountItem]
    last_30_days: list[DailyLeadCountItem]
    assignable_members: list[str]


class AdminLeadListResponse(BaseModel):
    items: list[AdminLeadSummary]
    total: int
    page: int
    page_size: int
    total_pages: int
    stats: AdminDashboardStats
