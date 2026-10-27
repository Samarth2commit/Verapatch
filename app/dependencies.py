
from collections.abc import Generator

from sqlalchemy.orm import Session

from app.database import SessionLocal


def get_db() -> Generator[Session, None, None]:
    # Open a database session for this request.
    db = SessionLocal()

    try:
        # FastAPI can use this session inside an endpoint.
        yield db
    finally:
        # Always close the session, even if an error occurs.
        db.close()
