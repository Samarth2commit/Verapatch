
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base
from app.dependencies import get_db
from app.main import app


# Use a separate, in-memory SQLite database for tests.
# It exists only while the Python test process is running.
test_engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestSessionLocal = sessionmaker(
    bind=test_engine,
    autoflush=False,
    autocommit=False,
)


@pytest.fixture
def client():
    # Create fresh database tables for each test.
    Base.metadata.create_all(bind=test_engine)

    # Replace the application's normal database session
    # with a session connected to our test database.
    def override_get_db():
        db = TestSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        # Restore the normal application dependencies.
        app.dependency_overrides.clear()

        # Remove the test tables after this test finishes.
        Base.metadata.drop_all(bind=test_engine)

