


# Import the FastAPI application we want to test.
from app.main import app

# Create a test client for sending requests to our app.
# This lets us test endpoints without manually starting Uvicorn.



def test_health_endpoint(client):
    # Send a GET request to the same endpoint we tested in Swagger UI.
    response = client.get("/health")

    # Verify that the HTTP request succeeded.
    assert response.status_code == 200

    # Verify that the response contains the expected JSON data.
    assert response.json() == {
        "status": "ok",
        "service": "verapatch-api",
    }
    # Confirm that the server identifies the response as JSON.
    assert response.headers["content-type"].startswith("application/json")