from datetime import datetime
from email.message import EmailMessage
import logging
import smtplib
from typing import Any

import httpx

from app.core.config import Settings

logger = logging.getLogger("bawaal.email")

RESEND_API_URL = "https://api.resend.com/emails"


def format_lead_email_content(
    *,
    lead_id: int,
    name: str,
    visitor_email: str,
    phone: str | None,
    company: str | None,
    services: list[str],
    message: str,
    created_at: datetime,
) -> tuple[str, str]:
    """Return subject and plain-text body for a lead notification."""
    subject = f"[Bawaal Media] New brief #{lead_id} from {name}"
    body = "\n".join(
        [
            f"Lead ID: {lead_id}",
            f"Submitted At: {created_at.isoformat()}",
            f"Name: {name}",
            f"Email: {visitor_email}",
            f"Phone: {phone or '-'}",
            f"Company: {company or '-'}",
            f"Services: {', '.join(services)}",
            "",
            "Brief:",
            message,
        ]
    )
    return subject, body


def build_lead_notification_message(
    *,
    recipients: list[str],
    smtp_from: str,
    lead_id: int,
    name: str,
    visitor_email: str,
    phone: str | None,
    company: str | None,
    services: list[str],
    message: str,
    created_at: datetime,
) -> EmailMessage:
    """Build an email notification with visitor email as Reply-To."""
    subject, body = format_lead_email_content(
        lead_id=lead_id,
        name=name,
        visitor_email=visitor_email,
        phone=phone,
        company=company,
        services=services,
        message=message,
        created_at=created_at,
    )
    msg = EmailMessage()
    msg["From"] = smtp_from
    msg["To"] = ", ".join(recipients)
    msg["Reply-To"] = visitor_email
    msg["Subject"] = subject
    msg.set_content(body)
    return msg


def send_smtp_email(settings: Settings, email_message: EmailMessage) -> None:
    """Deliver email message synchronously via SMTP (STARTTLS or SSL)."""
    if settings.smtp_port == 465 and not settings.smtp_use_tls:
        with smtplib.SMTP_SSL(
            settings.smtp_host, settings.smtp_port, timeout=15
        ) as client:
            if settings.smtp_username:
                client.login(settings.smtp_username, settings.smtp_password)
            client.send_message(email_message)
        return

    with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as client:
        client.ehlo()
        if settings.smtp_use_tls:
            client.starttls()
            client.ehlo()
        if settings.smtp_username:
            client.login(settings.smtp_username, settings.smtp_password)
        client.send_message(email_message)


def send_resend_email(
    settings: Settings,
    *,
    recipients: list[str],
    reply_to: str,
    subject: str,
    text: str,
) -> str | None:
    """Deliver an email via Resend's HTTPS API (port 443)."""
    payload: dict[str, Any] = {
        "from": settings.resend_from.strip() or "Bawaal Media <onboarding@resend.dev>",
        "to": recipients,
        "reply_to": reply_to,
        "subject": subject,
        "text": text,
    }
    response = httpx.post(
        RESEND_API_URL,
        headers={
            "Authorization": f"Bearer {settings.resend_api_key.strip()}",
            "Content-Type": "application/json",
        },
        json=payload,
        timeout=15.0,
    )
    response.raise_for_status()
    try:
        data = response.json()
        if isinstance(data, dict) and isinstance(data.get("id"), str):
            return data["id"]
    except ValueError:
        pass
    return None


def send_lead_notification_task(
    *,
    settings: Settings,
    lead_id: int,
    name: str,
    visitor_email: str,
    phone: str | None,
    company: str | None,
    services: list[str],
    message: str,
    created_at: datetime,
) -> None:
    """Background task that logs or delivers lead notifications via Resend or SMTP."""
    recipients = settings.lead_notify_emails
    if not recipients:
        logger.warning(
            "lead_notify_email_missing",
            extra={"lead_id": lead_id},
        )
        return

    if settings.resend_api_key.strip():
        subject, text = format_lead_email_content(
            lead_id=lead_id,
            name=name,
            visitor_email=visitor_email,
            phone=phone,
            company=company,
            services=services,
            message=message,
            created_at=created_at,
        )
        try:
            resend_id = send_resend_email(
                settings,
                recipients=recipients,
                reply_to=visitor_email,
                subject=subject,
                text=text,
            )
            logger.info(
                "lead_notification_sent",
                extra={
                    "provider": "resend",
                    "lead_id": lead_id,
                    "recipient_count": len(recipients),
                    "recipients": recipients,
                    "resend_id": resend_id,
                },
            )
        except httpx.HTTPStatusError as exc:
            logger.error(
                "lead_notification_failed",
                extra={
                    "provider": "resend",
                    "lead_id": lead_id,
                    "recipient_count": len(recipients),
                    "status_code": exc.response.status_code,
                    "error_type": type(exc).__name__,
                },
            )
        except Exception as exc:
            logger.error(
                "lead_notification_failed",
                extra={
                    "provider": "resend",
                    "lead_id": lead_id,
                    "recipient_count": len(recipients),
                    "error_type": type(exc).__name__,
                },
            )
        return

    if not settings.smtp_host.strip():
        logger.info(
            "lead_notification_logged_only",
            extra={
                "lead_id": lead_id,
                "recipient_count": len(recipients),
                "recipients": recipients,
                "service_count": len(services),
            },
        )
        return

    email_message = build_lead_notification_message(
        recipients=recipients,
        smtp_from=settings.smtp_from,
        lead_id=lead_id,
        name=name,
        visitor_email=visitor_email,
        phone=phone,
        company=company,
        services=services,
        message=message,
        created_at=created_at,
    )

    try:
        send_smtp_email(settings, email_message)
        logger.info(
            "lead_notification_sent",
            extra={
                "provider": "smtp",
                "lead_id": lead_id,
                "recipient_count": len(recipients),
                "recipients": recipients,
                "smtp_host": settings.smtp_host,
            },
        )
    except Exception as exc:
        logger.error(
            "lead_notification_failed",
            extra={
                "provider": "smtp",
                "lead_id": lead_id,
                "recipient_count": len(recipients),
                "smtp_host": settings.smtp_host,
                "error_type": type(exc).__name__,
            },
        )
