import pytest


def test_health_check(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_register_creates_user_without_exposing_password(client):
    response = client.post("/api/auth/register", json={"username": "  Priya.Sharma ", "password": "Budget2026"})

    assert response.status_code == 201
    body = response.json()
    assert body["username"] == "priya.sharma"
    assert set(body) == {"id", "username", "created_at"}


def test_register_rejects_duplicate_username_case_insensitively(client, registered_user):
    response = client.post("/api/auth/register", json={"username": "JACOB_JONES", "password": "Another2026"})

    assert response.status_code == 409
    assert response.json()["detail"] == "That username is already taken"


@pytest.mark.parametrize(
    "username, password",
    [
        ("ab", "Budget2026"),
        ("has space", "Budget2026"),
        ("name!", "Budget2026"),
        ("valid_name", "short1"),
        ("valid_name", "onlyletters"),
        ("valid_name", "12345678"),
        ("valid_name", "a1" * 40),
    ],
)
def test_register_rejects_invalid_input(client, username, password):
    response = client.post("/api/auth/register", json={"username": username, "password": password})
    assert response.status_code == 422


def test_login_returns_token_and_user(client, registered_user):
    response = client.post("/api/auth/login", json={"username": "Jacob_Jones", "password": "Savings2026"})

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]
    assert body["user"]["username"] == "jacob_jones"


@pytest.mark.parametrize(
    "username, password",
    [("jacob_jones", "WrongPassword1"), ("nobody_here", "Savings2026")],
)
def test_login_rejects_bad_credentials_with_same_message(client, registered_user, username, password):
    response = client.post("/api/auth/login", json={"username": username, "password": password})

    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect username or password"


def test_current_user_with_valid_token(client, registered_user):
    token = client.post("/api/auth/login", json=registered_user).json()["access_token"]

    response = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})

    assert response.status_code == 200
    assert response.json()["username"] == "jacob_jones"


@pytest.mark.parametrize("headers", [{}, {"Authorization": "Bearer not-a-real-token"}])
def test_current_user_requires_valid_token(client, headers):
    response = client.get("/api/auth/me", headers=headers)
    assert response.status_code == 401
