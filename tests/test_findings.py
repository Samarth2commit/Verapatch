


# TestClient sends requests to our API without
# needing to start a separate Uvicorn server.




def test_create_finding_returns_201(client):
    finding = {
        "title": "SQL injection risk",
        "severity": "high",
        "file_path": "app/database.py",
        "line_number": 42,
    }

    response = client.post("/findings", json=finding)

    assert response.status_code == 201

    # The database adds an automatically generated ID.
    saved_finding = response.json()
    assert isinstance(saved_finding["id"], int)

    # The submitted data must remain unchanged.
    assert saved_finding["title"] == finding["title"]
    assert saved_finding["severity"] == finding["severity"]
    assert saved_finding["file_path"] == finding["file_path"]
    assert saved_finding["line_number"] == finding["line_number"]


def test_invalid_severity_returns_422(client):
    finding = {
        "title": "SQL injection risk",
        "severity": "super-dangerous",
        "file_path": "app/database.py",
        "line_number": 42,
    }

    response = client.post("/findings", json=finding)

    assert response.status_code == 422


def test_missing_title_returns_422(client):
    finding = {
        "severity": "high",
        "file_path": "app/database.py",
        "line_number": 42,
    }

    response = client.post("/findings", json=finding)

    assert response.status_code == 422



def test_list_findings_returns_saved_records(client):
    # Create a finding first.
    finding = {
        "title": "Test stored vulnerability",
        "severity": "medium",
        "file_path": "app/example.py",
        "line_number": 10,
    }

    create_response = client.post("/findings", json=finding)
    assert create_response.status_code == 201

    # Retrieve all saved findings.
    list_response = client.get("/findings")

    assert list_response.status_code == 200

    # Confirm the newly created finding is present.
    saved_findings = list_response.json()
    created_id = create_response.json()["id"]

    matching_findings = [
        item for item in saved_findings
        if item["id"] == created_id
    ]

    assert len(matching_findings) == 1
    assert matching_findings[0]["title"] == finding["title"]
    assert matching_findings[0]["severity"] == finding["severity"]


def test_ingest_scanner_finding(client):
    response = client.post(
        "/findings/ingest",
        json={
            "message": "SQL injection risk",
            "severity": "ERROR",
            "path": "app/database.py",
            "line": 42,
        },
    )

    assert response.status_code == 201

    data = response.json()
    assert data["title"] == "SQL injection risk"
    assert data["severity"] == "high"
    assert data["file_path"] == "app/database.py"
    assert data["line_number"] == 42
    assert isinstance(data["id"], int)


def test_ingest_rejects_invalid_severity(client):
    response = client.post(
        "/findings/ingest",
        json={
            "title": "Example vulnerability",
            "severity": "unknown",
            "file_path": "app/example.py",
            "line_number": 5,
        },
    )

    assert response.status_code == 422