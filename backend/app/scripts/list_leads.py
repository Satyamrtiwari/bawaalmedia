import asyncio
import json

from sqlalchemy import select

from app.core.database import get_session_factory
from app.models.lead import Lead


async def _print_leads() -> None:
    session_factory = get_session_factory()
    async with session_factory() as session:
        stmt = select(Lead).order_by(Lead.created_at.desc(), Lead.id.desc())
        leads = list((await session.execute(stmt)).scalars().all())

    if not leads:
        print("No leads saved yet.")
        return

    print(f"Total saved leads: {len(leads)}")
    print("-" * 72)
    for lead in leads:
        created = lead.created_at.isoformat() if lead.created_at else "-"
        print(f"#{lead.id} | {created}")
        print(f"  Name    : {lead.name}")
        print(f"  Email   : {lead.email}")
        print(f"  Phone   : {lead.phone or '-'}")
        print(f"  Company : {lead.company or '-'}")
        print(f"  Services: {json.dumps(lead.services)}")
        print(f"  Message : {lead.message}")
        print("-" * 72)


def main() -> None:
    asyncio.run(_print_leads())


if __name__ == "__main__":
    main()
