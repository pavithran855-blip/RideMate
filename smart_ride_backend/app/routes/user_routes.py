import random
import smtplib
import time
from email.message import EmailMessage

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.auth.jwt_handler import create_access_token
from app.auth.security import hash_password, verify_password
from app.config import settings
from app.database import get_db
from app.models.user import User
from app.schemas.user_schema import TokenResponse, UserCreate, UserLogin, UserResponse

router = APIRouter(tags=["users"])

otp_store: dict[str, dict] = {}


def _user_response(user: User) -> UserResponse:
    return UserResponse(id=user.id, name=user.name, email=user.email, phone=user.phone)


def _token_response(user: User, message: str) -> TokenResponse:
    access_token = create_access_token(
        data={"sub": user.email, "user_id": user.id, "role": "user"}
    )
    return TokenResponse(
        message=message,
        access_token=access_token,
        user=_user_response(user),
    )


def send_otp_email(to_email: str, otp: str) -> None:
    if not settings.EMAIL_USER or not settings.EMAIL_PASSWORD:
        raise HTTPException(
            status_code=503,
            detail="Email service is not configured on the server",
        )

    message = EmailMessage()
    message["Subject"] = "RideMate OTP Verification"
    message["From"] = settings.EMAIL_USER
    message["To"] = to_email
    message.set_content(
        f"Hello,\n\nYour RideMate OTP is: {otp}\n\n"
        f"This OTP is valid for 5 minutes.\n\nThank you,\nRideMate Team"
    )

    with smtplib.SMTP(settings.EMAIL_HOST, settings.EMAIL_PORT) as server:
        server.starttls()
        server.login(settings.EMAIL_USER, settings.EMAIL_PASSWORD)
        server.send_message(message)


@router.get("/users")
def get_users(db: Session = Depends(get_db)):
    users = db.query(User).all()
    return [_user_response(u) for u in users]


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return _user_response(current_user)


@router.post("/register")
def register_user(user: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    existing_phone = db.query(User).filter(User.phone == user.phone).first()
    if existing_phone:
        raise HTTPException(status_code=400, detail="Phone number already registered")

    new_user = User(
        name=user.name,
        email=user.email,
        phone=user.phone,
        password=hash_password(user.password),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "User registered successfully",
        "user": _user_response(new_user),
    }


@router.post("/login", response_model=TokenResponse)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == credentials.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if not verify_password(credentials.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid password")
    return _token_response(user, "Login successful")


@router.post("/forgot-password")
def forgot_password(email: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    otp = str(random.randint(100000, 999999))
    otp_store[email] = {"otp": otp, "expires": time.time() + 300}
    send_otp_email(email, otp)

    return {"message": "OTP sent successfully to email"}


@router.post("/verify-otp", response_model=TokenResponse)
def verify_otp(email: str, otp: str, db: Session = Depends(get_db)):
    saved = otp_store.get(email)
    if not saved:
        raise HTTPException(status_code=400, detail="OTP not requested")
    if time.time() > saved["expires"]:
        raise HTTPException(status_code=400, detail="OTP expired")
    if saved["otp"] != otp:
        raise HTTPException(status_code=401, detail="Invalid OTP")

    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    del otp_store[email]
    return _token_response(user, "OTP verified successfully")
