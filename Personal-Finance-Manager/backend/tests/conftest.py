import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_database_session
from app.main import app


@pytest.fixture
def client():
    test_engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestSession = sessionmaker(bind=test_engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=test_engine)

    def get_test_session():
        session = TestSession()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_database_session] = get_test_session
    yield TestClient(app)
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture
def registered_user(client):
    credentials = {"username": "jacob_jones", "password": "Savings2026"}
    client.post("/api/auth/register", json=credentials)
    return credentials


def register_and_sign_in(client, username: str, password: str) -> dict[str, str]:
    client.post("/api/auth/register", json={"username": username, "password": password})
    login_response = client.post("/api/auth/login", json={"username": username, "password": password})
    return {"Authorization": f"Bearer {login_response.json()['access_token']}"}


@pytest.fixture
def auth_headers(client):
    return register_and_sign_in(client, "ananya_rao", "Wallet2026")


@pytest.fixture
def other_user_headers(client):
    return register_and_sign_in(client, "rohan_mehta", "Ledger2026")
