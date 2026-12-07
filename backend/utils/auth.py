import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from typing import Any, Dict, Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import User

PBKDF2_ITERATIONS = 200_000
TOKEN_EXPIRE_SECONDS = 60 * 60 * 24 * 7  # 7 days

_bearer_scheme = HTTPBearer(auto_error=False)


def _load_or_create_secret_key() -> str:
    """Returns AUTH_SECRET_KEY from env or a persisted local secret file."""
    env_secret = os.getenv("AUTH_SECRET_KEY") or os.getenv("JWT_SECRET_KEY")
    if env_secret:
        return env_secret

    secret_file = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "..", "data", ".auth_secret")
    )
    try:
        if os.path.exists(secret_file):
            with open(secret_file, "r", encoding="utf-8") as f:
                val = f.read().strip()
                if val:
                    return val
        os.makedirs(os.path.dirname(secret_file), exist_ok=True)
        generated = secrets.token_hex(32)
        with open(secret_file, "w", encoding="utf-8") as f:
            f.write(generated)
        return generated
    except Exception:
        return "sme360_dev_fallback_secret_change_in_production"


_SECRET_KEY = _load_or_create_secret_key().encode("utf-8")


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode((data + padding).encode("ascii"))


def hash_password(password: str) -> str:
    """Hashes a plaintext password with per-user salt using PBKDF2-HMAC-SHA256."""
    salt = os.urandom(16)
    derived = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt,
        PBKDF2_ITERATIONS,
    )
    return f"pbkdf2_sha256${PBKDF2_ITERATIONS}${salt.hex()}${derived.hex()}"


def verify_password(password: str, stored_hash: Optional[str]) -> bool:
    """Verifies a plaintext password against a stored PBKDF2 hash."""
    if not stored_hash or "$" not in stored_hash:
        return False
    try:
        algo, iter_str, salt_hex, hash_hex = stored_hash.split("$", 3)
        if algo != "pbkdf2_sha256":
            return False
        iterations = int(iter_str)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(hash_hex)
        candidate = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            salt,
            iterations,
        )
        return hmac.compare_digest(candidate, expected)
    except Exception:
        return False


def create_access_token(
    user_id: str,
    email: str,
    full_name: Optional[str] = None,
    role: str = "user",
    expires_in: int = TOKEN_EXPIRE_SECONDS,
) -> str:
    """Creates a signed HMAC-SHA256 JWT token."""
    now = int(time.time())
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {
        "sub": user_id,
        "email": email,
        "full_name": full_name or "",
        "role": role or "user",
        "iat": now,
        "exp": now + expires_in,
    }
    header_b64 = _b64url_encode(json.dumps(header, separators=(",", ":")).encode("utf-8"))
    payload_b64 = _b64url_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
    sig = hmac.new(_SECRET_KEY, signing_input, hashlib.sha256).digest()
    return f"{header_b64}.{payload_b64}.{_b64url_encode(sig)}"


def decode_access_token(token: str) -> Optional[Dict[str, Any]]:
    """Validates signature and expiration of a JWT token and returns payload."""
    try:
        parts = token.split(".")
        if len(parts) != 3:
            return None
        header_b64, payload_b64, sig_b64 = parts
        signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
        expected_sig = hmac.new(_SECRET_KEY, signing_input, hashlib.sha256).digest()
        provided_sig = _b64url_decode(sig_b64)
        if not hmac.compare_digest(expected_sig, provided_sig):
            return None
        payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
        if payload.get("exp", 0) < int(time.time()):
            return None
        return payload
    except Exception:
        return None


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(_bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """
    Requires a valid Bearer access token.
    Used to protect report download and user-authenticated endpoints.
    """
    if not credentials or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required to download business plan reports. Please sign in or sign up.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = decode_access_token(credentials.credentials)
    if not payload or not payload.get("sub"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Your session has expired or is invalid. Please sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db.query(User).filter(User.id == payload["sub"]).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found. Please sign in or sign up.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


def get_current_admin(
    current_user: User = Depends(get_current_user),
) -> User:
    """Requires an authenticated user with the 'admin' role."""
    if (getattr(current_user, "role", "user") or "user").lower() != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator privileges are required to access this resource.",
        )
    return current_user


def seed_default_admin(db: Session) -> User:
    """
    Ensures the dedicated system administrator account (admin@rp.com) exists
    and has admin role and credentials initialized.
    """
    admin_email = os.getenv("ADMIN_EMAIL", "admin@rp.com").strip().lower()
    admin_password = os.getenv("ADMIN_PASSWORD", "admin123")

    existing = db.query(User).filter(User.email == admin_email).first()
    if existing:
        changed = False
        if (existing.role or "user").lower() != "admin":
            existing.role = "admin"
            changed = True
        if not existing.password_hash:
            existing.password_hash = hash_password(admin_password)
            changed = True
        if not existing.full_name:
            existing.full_name = "System Administrator"
            changed = True
        if changed:
            db.commit()
            db.refresh(existing)
        return existing

    admin_user = User(
        email=admin_email,
        full_name="System Administrator",
        role="admin",
        password_hash=hash_password(admin_password),
    )
    db.add(admin_user)
    db.commit()
    db.refresh(admin_user)
    return admin_user
