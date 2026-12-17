from datetime import datetime
from email.message import EmailMessage
import logging
import smtplib

from app.core.config import Settings

logger = logging.getLogger("bawaal.email")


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
    msg = EmailMessage()
    msg["From"] = smtp_from
    msg["To"] = ", ".join(recipients)
    msg["Reply-To"] = visitor_email
    msg["Subject"] = f"[Bawaal Media] New brief #{lead_id} from {name}"

    body_lines = [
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
    msg.set_content("\n".join(body_lines))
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
    """Background task that logs or delivers lead notifications safely."""
    recipients = settings.lead_notify_emails
    if not recipients:
        logger.warning(
            "lead_notify_email_missing",
            extra={"lead_id": lead_id},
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
                "lead_id": lead_id,
                "recipient_count": len(recipients),
                "smtp_host": settings.smtp_host,
                "error_type": type(exc).__name__,
            },
        )
