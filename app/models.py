
from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


# Each object of this class represents one row
# in the "findings" database table.
class Finding(Base):
    __tablename__ = "findings"

    # Unique ID generated for each stored finding.
    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    # Description or title of the vulnerability.
    title: Mapped[str] = mapped_column(String(200), nullable=False)

    # Example: low, medium, high, critical.
    severity: Mapped[str] = mapped_column(String(20), nullable=False)

    # Path of the affected source-code file.
    file_path: Mapped[str] = mapped_column(String, nullable=False)

    # Line where the vulnerability was detected.
    line_number: Mapped[int] = mapped_column(Integer, nullable=False)
