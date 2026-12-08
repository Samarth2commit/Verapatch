
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

# SQLite stores our database in a local file.
# The file will be created when the database is first used.
DATABASE_URL = "sqlite:///./verapatch.db"

# Create the database engine.
# It manages the connection between our Python application
# and the SQLite database.
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
)

# Base is the parent class for all our database table models.
class Base(DeclarativeBase):
    pass


# SessionLocal creates database sessions.
# A session lets us read, insert, update, and delete records.
SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
)
