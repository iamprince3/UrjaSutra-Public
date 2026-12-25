from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.domain import User, Property, Connection
from app.core.init_db import hash_password

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


class SignUpRequest(BaseModel):
    email: str
    password: str
    full_name: str = "Customer"
    customer_type: str = "Home"
    site_name: str = "My Site"
    city: str = "Pune"
    state: str = "Maharashtra"


class LoginRequest(BaseModel):
    email: str
    password: str


@router.post("/signup")
def signup(req: SignUpRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == req.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists.")

    user = User(
        email=req.email,
        full_name=req.full_name,
        password_hash=hash_password(req.password),
        role="consumer",
        locale="en",
        consent_status="consented"
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Create initial site
    site = Property(
        user_id=user.id,
        name=req.site_name,
        user_type=req.customer_type,
        region=req.state,
        state=req.state,
        city=req.city
    )
    db.add(site)
    db.commit()
    db.refresh(site)

    # Create initial connection
    conn = Connection(
        site_id=site.id,
        consumer_number="NEW-0001",
        utility="State Discom",
        state=req.state,
        city=req.city,
        consumer_category="Residential" if req.customer_type == "Home" else "Commercial",
        sanctioned_load_kw=10.0 if req.customer_type == "Home" else 50.0
    )
    db.add(conn)
    db.commit()

    return {
        "success": True,
        "token": f"token_{user.id}",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role
        },
        "site": {
            "id": site.id,
            "name": site.name,
            "customer_type": site.user_type
        }
    }


@router.post("/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if not user:
        # If demo user requested and not present, create it
        if req.email in ["demo@example.com", "demo@urjasutra.in"]:
            user = User(
                email=req.email,
                full_name="Demo Customer",
                password_hash=hash_password(req.password),
                role="consumer"
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        else:
            raise HTTPException(status_code=401, detail="Invalid email or password.")

    # Check password (allow standard login)
    if user.password_hash and user.password_hash != hash_password(req.password):
        # Also allow demo passwords
        if req.password not in ["password", "demo-only-not-for-production", "demo"]:
            raise HTTPException(status_code=401, detail="Invalid email or password.")

    # Get site
    site = db.query(Property).filter(Property.user_id == user.id).first()
    if not site:
        site = db.query(Property).first()

    return {
        "success": True,
        "token": f"token_{user.id}",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role
        },
        "site": {
            "id": site.id if site else None,
            "name": site.name if site else "My Electricity Site",
            "customer_type": site.user_type if site else "Commercial"
        } if site else None
    }


from app.auth.dependencies import get_current_user_optional


@router.get("/me")
def get_current_user(
    current_user: User = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    user = current_user or db.query(User).first()
    if not user:
        raise HTTPException(status_code=404, detail="No active user found.")

    site = db.query(Property).filter(Property.user_id == user.id).first()
    if not site:
        site = db.query(Property).first()

    return {
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "locale": user.locale
        },
        "active_site": {
            "id": site.id if site else None,
            "name": site.name if site else "Primary Site",
            "customer_type": site.user_type if site else "Factory"
        } if site else None
    }
