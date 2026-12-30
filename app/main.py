"""FastAPI entry point for HostelFlow (Flowboard) — Fee Management & Financial Reports."""

from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import Depends, FastAPI, Request
from fastapi.responses import HTMLResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.auth import get_optional_user
from app.config import BASE_DIR, HOSTEL_ORG_NAME
from app.database import init_db
from app.models import User, UserRole
from app.routers import (
    audit_router,
    auth_router,
    expenses_router,
    fees_router,
    notifications_router,
    payments_router,
    portal_router,
    reports_router,
)
from app.seed import seed_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    # Auto-seed once on fresh database so demo & live dashboard work immediately
    seed_database()
    yield


app = FastAPI(
    title="HostelFlow (Flowboard) — Fee Management & Financial Reports",
    version="2.5.0",
    lifespan=lifespan,
)

STATIC_DIR = Path(BASE_DIR) / "static"
TEMPLATES_DIR = Path(BASE_DIR) / "templates"
STATIC_DIR.mkdir(exist_ok=True)
TEMPLATES_DIR.mkdir(exist_ok=True)

app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")
templates = Jinja2Templates(directory=str(TEMPLATES_DIR))

# API Routers
app.include_router(auth_router.router)
app.include_router(fees_router.router)
app.include_router(payments_router.router)
app.include_router(expenses_router.router)
app.include_router(reports_router.router)
app.include_router(notifications_router.router)
app.include_router(portal_router.router)
app.include_router(audit_router.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "app": HOSTEL_ORG_NAME, "version": "2.5.0"}


# ========================
# HTML PAGE ROUTES
# ========================
def _role_home(user: User) -> str:
    if user.role == UserRole.ADMIN:
        return "/fee-management"
    if user.role == UserRole.WARDEN:
        return "/warden"
    return "/student"


@app.get("/", response_class=HTMLResponse)
def root_page(request: Request, user: User | None = Depends(get_optional_user)):
    if user:
        return RedirectResponse(url=_role_home(user), status_code=302)
    return templates.TemplateResponse(request, "login.html", {"org_name": HOSTEL_ORG_NAME})


@app.get("/login", response_class=HTMLResponse)
def login_page(request: Request, user: User | None = Depends(get_optional_user)):
    if user:
        return RedirectResponse(url=_role_home(user), status_code=302)
    return templates.TemplateResponse(request, "login.html", {"org_name": HOSTEL_ORG_NAME})


@app.get("/fee-management", response_class=HTMLResponse)
def fee_management_page(request: Request, user: User | None = Depends(get_optional_user)):
    if not user:
        return RedirectResponse(url="/login", status_code=302)
    if user.role != UserRole.ADMIN:
        return RedirectResponse(url=_role_home(user), status_code=302)
    return templates.TemplateResponse(request, "fee_management.html", {"active_page": "fees"})


@app.get("/financial-reports", response_class=HTMLResponse)
def financial_reports_page(request: Request, user: User | None = Depends(get_optional_user)):
    if not user:
        return RedirectResponse(url="/login", status_code=302)
    if user.role != UserRole.ADMIN:
        return RedirectResponse(url=_role_home(user), status_code=302)
    return templates.TemplateResponse(request, "financial_reports.html", {"active_page": "reports"})


@app.get("/fee-structures", response_class=HTMLResponse)
def fee_structures_page(request: Request, user: User | None = Depends(get_optional_user)):
    if not user:
        return RedirectResponse(url="/login", status_code=302)
    if user.role != UserRole.ADMIN:
        return RedirectResponse(url=_role_home(user), status_code=302)
    return templates.TemplateResponse(request, "fee_structures.html", {"active_page": "structures"})


@app.get("/expenses", response_class=HTMLResponse)
def expenses_page(request: Request, user: User | None = Depends(get_optional_user)):
    if not user:
        return RedirectResponse(url="/login", status_code=302)
    if user.role != UserRole.ADMIN:
        return RedirectResponse(url=_role_home(user), status_code=302)
    return templates.TemplateResponse(request, "expenses.html", {"active_page": "expenses"})


@app.get("/receipts", response_class=HTMLResponse)
def receipts_page(request: Request, user: User | None = Depends(get_optional_user)):
    if not user:
        return RedirectResponse(url="/login", status_code=302)
    if user.role != UserRole.ADMIN:
        return RedirectResponse(url=_role_home(user), status_code=302)
    return templates.TemplateResponse(request, "receipts.html", {"active_page": "receipts"})


@app.get("/warden", response_class=HTMLResponse)
def warden_page(request: Request, user: User | None = Depends(get_optional_user)):
    if not user:
        return RedirectResponse(url="/login", status_code=302)
    if user.role != UserRole.WARDEN:
        return RedirectResponse(url=_role_home(user), status_code=302)
    return templates.TemplateResponse(request, "warden_dashboard.html", {"active_page": "warden"})


@app.get("/student", response_class=HTMLResponse)
def student_page(request: Request, user: User | None = Depends(get_optional_user)):
    if not user:
        return RedirectResponse(url="/login", status_code=302)
    if user.role != UserRole.STUDENT:
        return RedirectResponse(url=_role_home(user), status_code=302)
    return templates.TemplateResponse(request, "student_portal.html", {"active_page": "student"})
