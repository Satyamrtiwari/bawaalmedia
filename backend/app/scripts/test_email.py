from datetime import datetime, timezone
from email.message import EmailMessage
import sys

from app.core.config import get_settings
from app.services.email import send_smtp_email


def main() -> int:
    settings = get_settings()
    recipients = settings.lead_notify_emails

    if not settings.smtp_host.strip():
        print("ERROR: SMTP_HOST is empty in backend/.env.")
        return 1

    if not recipients:
        print("ERROR: LEAD_NOTIFY_EMAIL is empty in backend/.env.")
        return 1

    mode = (
        "SSL (port 465)"
        if settings.smtp_port == 465 and not settings.smtp_use_tls
        else ("STARTTLS" if settings.smtp_use_tls else "Plain SMTP")
    )

    print("Sending test email with:")
    print(f"  SMTP Host : {settings.smtp_host}:{settings.smtp_port} ({mode})")
    print(f"  Username  : {settings.smtp_username or '(none)'}")
    print(f"  Password  : {'***set***' if settings.smtp_password else '(empty)'}")
    print(f"  From      : {settings.smtp_from}")
    print(f"  To        : {', '.join(recipients)}")

    msg = EmailMessage()
    msg["From"] = settings.smtp_from
    msg["To"] = ", ".join(recipients)
    msg["Reply-To"] = settings.smtp_from
    msg["Subject"] = "[Bawaal Media] Local SMTP test email"
    msg.set_content(
        "\n".join(
            [
                "This is a test email from the Bawaal Media FastAPI backend.",
                f"Sent at (UTC): {datetime.now(timezone.utc).isoformat()}",
                f"Recipients: {', '.join(recipients)}",
            ]
        )
    )

    try:
        send_smtp_email(settings, msg)
    except Exception as exc:
        err_text = str(exc)
        if settings.smtp_password:
            err_text = err_text.replace(settings.smtp_password, "***")
        print(f"FAILED ({type(exc).__name__}): {err_text}")
        return 1

    print(f"SUCCESS: Test email sent to {', '.join(recipients)}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
