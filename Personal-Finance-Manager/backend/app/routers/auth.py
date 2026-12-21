from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_database_session
from app.dependencies import get_current_user
from app.models import User
from app.schemas import LoginRequest, RegisterRequest, TokenResponse, UserResponse
from app.security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

USERNAME_TAKEN_MESSAGE = "That username is already taken"
INVALID_LOGIN_MESSAGE = "Incorrect username or password"


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(registration: RegisterRequest, session: Session = Depends(get_database_session)):
    existing_user = session.scalar(select(User).where(User.username == registration.username))
    if existing_user is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=USERNAME_TAKEN_MESSAGE)

    new_user = User(username=registration.username, password_hash=hash_password(registration.password))
    session.add(new_user)
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=USERNAME_TAKEN_MESSAGE)
    session.refresh(new_user)
    return new_user


@router.post("/login", response_model=TokenResponse)
def login_user(credentials: LoginRequest, session: Session = Depends(get_database_session)):
    user = session.scalar(select(User).where(User.username == credentials.username))
    if user is None or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=INVALID_LOGIN_MESSAGE)

    return TokenResponse(access_token=create_access_token(user.id), user=user)


@router.get("/me", response_model=UserResponse)
def read_current_user(current_user: User = Depends(get_current_user)):
    return current_user
