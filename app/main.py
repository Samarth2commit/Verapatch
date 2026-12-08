
from typing import Any

from fastapi import HTTPException
from app.normalization import normalize_finding

from fastapi import Depends, FastAPI
from sqlalchemy.orm import Session

from app.database import Base, engine
from app.dependencies import get_db
from app.models import Finding
from app.schemas import VulnerabilityFinding




app = FastAPI(
    title="VeraPatch API",
    version="0.1.0",
)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {
        "status": "ok",
        "service": "verapatch-api",
    }


@app.post("/findings", status_code=201)
def create_finding(
    finding: VulnerabilityFinding,
    db: Session = Depends(get_db),
) -> dict[str, int | str]:
    # Convert the validated API data into a database record.
    db_finding = Finding(
        title=finding.title,
        severity=finding.severity,
        file_path=finding.file_path,
        line_number=finding.line_number,
    )

    # Stage the record for insertion.
    db.add(db_finding)

    # Commit the transaction to permanently save the record.
    db.commit()

    # Refresh the object to retrieve generated values, such as its ID.
    db.refresh(db_finding)

    # Return the saved finding, including its database ID.
    return {
        "id": db_finding.id,
        "title": db_finding.title,
        "severity": db_finding.severity,
        "file_path": db_finding.file_path,
        "line_number": db_finding.line_number,
    }



from sqlalchemy import select

# Add this endpoint below create_finding().
@app.get("/findings")
def list_findings(
    db: Session = Depends(get_db),
) -> list[dict[str, int | str]]:
    # Build a query to retrieve findings, oldest first.
    statement = select(Finding).order_by(Finding.id)

    # Execute the query and collect the database records.
    findings = db.scalars(statement).all()

    # Convert database objects into JSON-friendly dictionaries.
    return [
        {
            "id": finding.id,
            "title": finding.title,
            "severity": finding.severity,
            "file_path": finding.file_path,
            "line_number": finding.line_number,
        }
        for finding in findings
    ]


@app.post("/findings/ingest", status_code=201)
def ingest_finding(
    raw_finding: dict[str, Any],
    db: Session = Depends(get_db),
) -> dict[str, int | str]:
    # Step 1: Convert scanner data into VeraPatch's standard format.
    try:
        finding = normalize_finding(raw_finding)
    except ValueError as exc:
        # Return a clear client error if the input is invalid.
        raise HTTPException(
            status_code=422,
            detail=str(exc),
        ) from exc

    # Step 2: Create a database record from the normalized data.
    db_finding = Finding(
        title=finding.title,
        severity=finding.severity,
        file_path=finding.file_path,
        line_number=finding.line_number,
    )

    # Step 3: Save the record and generate its database ID.
    db.add(db_finding)
    db.commit()
    db.refresh(db_finding)

    # Step 4: Return the saved record to the API caller.
    return {
        "id": db_finding.id,
        "title": db_finding.title,
        "severity": db_finding.severity,
        "file_path": db_finding.file_path,
        "line_number": db_finding.line_number,
    }