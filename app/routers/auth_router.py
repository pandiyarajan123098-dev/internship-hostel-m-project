"""Authentication routes: login, logout, session info."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.auth import create_access_token, get_current_user, log_audit, verify_password
from app.config import AUTH_COOKIE_NAME, JWT_EXPIRE_HOURS
from app.database import get_db
from app.models import User
from app.schemas import LoginRequest

router = APIRouter(prefix="/api/auth", tags=["Auth"])


def _serialize_user(user: User) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role.value,
        "phone": user.phone,
        "assigned_hostel_id": user.assigned_hostel_id,
        "assigned_hostel_name": user.assigned_hostel.name if user.assigned_hostel else None,
        "student_id": user.student_profile.id if user.student_profile else None,
        "student_code": user.student_profile.student_code if user.student_profile else None,
    }


@router.post("/login")
def login(payload: LoginRequest, response: Response, db: Session = Depends(get_db)):
    user = db.execute(
        select(User)
        .options(joinedload(User.assigned_hostel), joinedload(User.student_profile))
        .where(User.email == payload.email.strip().lower())
    ).scalar_one_or_none()
    if not user or not user.is_active or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_access_token(user)
    response.set_cookie(
        key=AUTH_COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        max_age=JWT_EXPIRE_HOURS * 3600,
        path="/",
    )
    log_audit(db, user, "LOGIN", "User", user.id, f"{user.role.value} user signed in")
    db.commit()

    redirect_map = {
        "ADMIN": "/fee-management",
        "WARDEN": "/warden",
        "STUDENT": "/student",
    }
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": _serialize_user(user),
        "redirect_url": redirect_map.get(user.role.value, "/"),
    }


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(key=AUTH_COOKIE_NAME, path="/")
    return {"ok": True}


@router.get("/me")
def me(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    full = db.execute(
        select(User)
        .options(joinedload(User.assigned_hostel), joinedload(User.student_profile))
        .where(User.id == user.id)
    ).scalar_one()
    return _serialize_user(full)
