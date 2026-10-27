
from app.database import Base, engine

# Import the model so SQLAlchemy knows which tables to create.
from app.models import Finding


def init_db() -> None:
    # Create tables defined by our models if they don't exist.
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully.")


if __name__ == "__main__":
    init_db()

