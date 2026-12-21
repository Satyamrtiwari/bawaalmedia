from typing import Literal

# Fixed list of assignable team members until team accounts are added.
ASSIGNABLE_TEAM_MEMBERS: tuple[str, ...] = (
    "Mohasin Bagwan",
    "Khushi Mehta",
    "Ajim Rangrej",
    "Rehan Bagwan",
    "Satyam Tiwari",
)

LeadStatus = Literal["new", "contacted", "proposal_sent", "won", "lost"]
LEAD_STATUSES: tuple[LeadStatus, ...] = (
    "new",
    "contacted",
    "proposal_sent",
    "won",
    "lost",
)

UserRole = Literal["admin", "team"]
USER_ROLES: tuple[UserRole, ...] = ("admin", "team")

SESSION_IDLE_TIMEOUT_HOURS = 8
SESSION_ABSOLUTE_MAX_DAYS = 7
