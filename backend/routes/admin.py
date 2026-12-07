import os
import json
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified

from backend.database import get_db
from backend.models import AnalysisAuditLog, AnalysisRecord, User
from backend.schemas import PlanReviewRequest
from backend.utils.auth import get_current_admin
from src.orchestrator import analyze_business
from src.prediction.predictor import DEFAULT_MODEL_DIR

router = APIRouter(prefix="/api/admin", tags=["Administration"])

EXPECTED_PLAN_SECTIONS = [
    "executive_overview",
    "financial_plan",
    "marketing_plan",
    "operational_plan",
    "action_roadmap",
]


def _evaluate_plan_completeness(structured: Any) -> Dict[str, Any]:
    """Checks whether a generated business plan contains all expected narrative & financial blocks."""
    if isinstance(structured, str):
        try:
            structured = json.loads(structured)
        except Exception:
            structured = {}
    if not isinstance(structured, dict):
        structured = {}

    plan = structured.get("personalized_business_plan") or structured.get("business_plan") or {}
    if not isinstance(plan, dict):
        plan = {}

    present = [sec for sec in EXPECTED_PLAN_SECTIONS if bool(plan.get(sec))]
    missing = [sec for sec in EXPECTED_PLAN_SECTIONS if not bool(plan.get(sec))]
    score_pct = round((len(present) / len(EXPECTED_PLAN_SECTIONS)) * 100)

    has_feasibility = bool(structured.get("feasibility_analysis"))
    has_strategies = bool(structured.get("strategic_recommendations"))
    is_healthy = len(missing) == 0 and has_feasibility and has_strategies

    return {
        "completeness_pct": score_pct,
        "missing_sections": missing,
        "has_feasibility": has_feasibility,
        "has_strategies": has_strategies,
        "is_healthy": is_healthy,
    }


def _serialize_admin_plan(rec: AnalysisRecord) -> Dict[str, Any]:
    in_prof = rec.input_profile or {}
    if isinstance(in_prof, str):
        try:
            in_prof = json.loads(in_prof)
        except Exception:
            in_prof = {}

    health = _evaluate_plan_completeness(rec.structured_profile)
    b_name = rec.business_name or in_prof.get("business_name") or f"{rec.business_category} ({rec.district})"

    return {
        "id": rec.id,
        "business_name": b_name,
        "business_stage": rec.business_stage,
        "business_category": rec.business_category,
        "district": rec.district,
        "feasibility_label": rec.feasibility_label,
        "confidence_score": round(float(rec.confidence_score or 0.0), 4),
        "confidence_percent": f"{(float(rec.confidence_score or 0.0) * 100):.1f}%",
        "available_capital_lkr": float(in_prof.get("available_capital_lkr", 0.0) or 0.0),
        "is_deleted": bool(rec.is_deleted),
        "review_status": getattr(rec, "review_status", None) or "pending",
        "review_notes": getattr(rec, "review_notes", None) or "",
        "reviewed_by": getattr(rec, "reviewed_by", None),
        "reviewed_at": rec.reviewed_at.isoformat() if getattr(rec, "reviewed_at", None) else None,
        "created_at": rec.created_at.isoformat() if rec.created_at else None,
        "plan_health": health,
    }


@router.get("/overview")
def get_admin_overview(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Returns system diagnostics, model readiness, user stats, and business plan suitability counts."""
    rf_exists = os.path.exists(os.path.join(DEFAULT_MODEL_DIR, "random_forest.joblib"))
    prep_exists = os.path.exists(os.path.join(DEFAULT_MODEL_DIR, "preprocessor.joblib"))
    meta_exists = os.path.exists(os.path.join(DEFAULT_MODEL_DIR, "feature_metadata.json"))

    total_users = db.query(User).count()
    admin_users = db.query(User).filter(User.role == "admin").count()
    active_records = db.query(AnalysisRecord).filter(
        or_(AnalysisRecord.is_deleted == False, AnalysisRecord.is_deleted == None)
    ).all()
    deleted_count = db.query(AnalysisRecord).filter(AnalysisRecord.is_deleted == True).count()

    approved_count = sum(1 for r in active_records if (getattr(r, "review_status", None) or "pending") == "approved")
    needs_revision_count = sum(1 for r in active_records if (getattr(r, "review_status", None) or "pending") == "needs_revision")
    pending_count = len(active_records) - approved_count - needs_revision_count

    unhealthy_count = sum(
        1 for r in active_records if not _evaluate_plan_completeness(r.structured_profile)["is_healthy"]
    )
    audit_log_count = db.query(AnalysisAuditLog).count()

    return {
        "admin": {
            "id": current_admin.id,
            "email": current_admin.email,
            "full_name": current_admin.full_name,
        },
        "system_health": {
            "database_connected": True,
            "random_forest_loaded": rf_exists,
            "preprocessor_loaded": prep_exists,
            "feature_metadata_loaded": meta_exists,
            "overall_status": "healthy" if (rf_exists and prep_exists) else "degraded",
        },
        "counts": {
            "total_users": total_users,
            "admin_users": admin_users,
            "active_plans": len(active_records),
            "deleted_plans": deleted_count,
            "approved_plans": approved_count,
            "pending_plans": pending_count,
            "needs_revision_plans": needs_revision_count,
            "incomplete_plans": unhealthy_count,
            "audit_logs": audit_log_count,
        },
    }


@router.get("/plans")
def list_admin_plans(
    search: Optional[str] = Query(default=""),
    review_status: Optional[str] = Query(default="all"),
    include_deleted: bool = Query(default=False),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Lists generated business plans with plan suitability status and completeness checks."""
    query = db.query(AnalysisRecord)
    if not include_deleted:
        query = query.filter(or_(AnalysisRecord.is_deleted == False, AnalysisRecord.is_deleted == None))

    if search and search.strip():
        term = f"%{search.strip().lower()}%"
        query = query.filter(
            or_(
                AnalysisRecord.business_name.ilike(term),
                AnalysisRecord.business_category.ilike(term),
                AnalysisRecord.district.ilike(term),
                AnalysisRecord.feasibility_label.ilike(term),
            )
        )

    records = query.order_by(AnalysisRecord.created_at.desc()).limit(200).all()
    items = [_serialize_admin_plan(r) for r in records]

    if review_status and review_status != "all":
        items = [i for i in items if i["review_status"] == review_status]

    return {"total_count": len(items), "items": items}


@router.patch("/plans/{record_id}/review")
def review_business_plan(
    record_id: str,
    payload: PlanReviewRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Allows the administrator to approve or flag a generated business plan for suitability."""
    rec = db.query(AnalysisRecord).filter(AnalysisRecord.id == record_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Business analysis record not found.")

    rec.review_status = payload.review_status
    rec.review_notes = (payload.review_notes or "").strip() or None
    rec.reviewed_by = current_admin.email
    rec.reviewed_at = datetime.now(timezone.utc)

    audit_entry = AnalysisAuditLog(
        user_id=current_admin.id,
        user_email=current_admin.email,
        record_id=rec.id,
        action=f"admin_review_{payload.review_status}",
        business_name=rec.business_name,
        business_category=rec.business_category,
        district=rec.district,
        result_label=rec.feasibility_label,
        result_score=rec.confidence_score,
        inputs_snapshot={"review_status": payload.review_status, "review_notes": rec.review_notes},
    )
    db.add(audit_entry)
    db.commit()
    db.refresh(rec)

    return _serialize_admin_plan(rec)


@router.post("/plans/{record_id}/regenerate")
def regenerate_business_plan(
    record_id: str,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """
    Re-runs the end-to-end analysis and plan generator for a stored record so an admin
    can fix incomplete or broken plans and verify suitability.
    """
    rec = db.query(AnalysisRecord).filter(AnalysisRecord.id == record_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Business analysis record not found.")

    raw_input = rec.input_profile or {}
    if isinstance(raw_input, str):
        try:
            raw_input = json.loads(raw_input)
        except Exception:
            raw_input = {}

    if not raw_input:
        raise HTTPException(status_code=400, detail="Stored input profile is empty; cannot regenerate plan.")

    try:
        structured_profile = analyze_business(dict(raw_input))
        if isinstance(structured_profile.get("metadata"), dict):
            structured_profile["metadata"]["record_id"] = rec.id
        if rec.business_name:
            structured_profile["business_name"] = rec.business_name
            if isinstance(structured_profile.get("business_input"), dict):
                structured_profile["business_input"]["business_name"] = rec.business_name

        feas = structured_profile.get("feasibility_analysis", {})
        rec.feasibility_label = feas.get("predicted_label", rec.feasibility_label)
        rec.confidence_score = float(feas.get("confidence_score", rec.confidence_score or 0.0))
        rec.structured_profile = structured_profile
        flag_modified(rec, "structured_profile")

        audit_entry = AnalysisAuditLog(
            user_id=current_admin.id,
            user_email=current_admin.email,
            record_id=rec.id,
            action="admin_regenerated",
            business_name=rec.business_name,
            business_category=rec.business_category,
            district=rec.district,
            result_label=rec.feasibility_label,
            result_score=rec.confidence_score,
        )
        db.add(audit_entry)
        db.commit()
        db.refresh(rec)

        return _serialize_admin_plan(rec)
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Plan regeneration failed: {str(e)}")


@router.delete("/plans/{record_id}")
def admin_soft_delete_plan(
    record_id: str,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    rec = db.query(AnalysisRecord).filter(AnalysisRecord.id == record_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Business analysis record not found.")

    rec.is_deleted = True
    db.add(
        AnalysisAuditLog(
            user_id=current_admin.id,
            user_email=current_admin.email,
            record_id=rec.id,
            action="admin_deleted",
            business_name=rec.business_name,
            business_category=rec.business_category,
            district=rec.district,
        )
    )
    db.commit()
    return {"status": "deleted", "id": record_id}


@router.post("/plans/{record_id}/restore")
def admin_restore_plan(
    record_id: str,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    rec = db.query(AnalysisRecord).filter(AnalysisRecord.id == record_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Business analysis record not found.")

    rec.is_deleted = False
    db.add(
        AnalysisAuditLog(
            user_id=current_admin.id,
            user_email=current_admin.email,
            record_id=rec.id,
            action="admin_restored",
            business_name=rec.business_name,
            business_category=rec.business_category,
            district=rec.district,
        )
    )
    db.commit()
    return {"status": "restored", "id": record_id}


@router.get("/users")
def list_registered_users(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Returns all registered user and administrator accounts without sensitive credentials."""
    users = db.query(User).order_by(User.created_at.desc()).all()
    return {
        "total_count": len(users),
        "items": [
            {
                "id": u.id,
                "full_name": u.full_name,
                "email": u.email,
                "role": getattr(u, "role", "user") or "user",
                "created_at": u.created_at.isoformat() if u.created_at else None,
            }
            for u in users
        ],
    }


@router.get("/audit-logs")
def list_system_audit_logs(
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Returns chronological system audit logs for error diagnosis and governance."""
    logs = (
        db.query(AnalysisAuditLog)
        .order_by(AnalysisAuditLog.created_at.desc())
        .limit(limit)
        .all()
    )
    return {
        "total_count": len(logs),
        "items": [
            {
                "id": l.id,
                "action": l.action,
                "user_email": l.user_email,
                "record_id": l.record_id,
                "business_name": l.business_name,
                "business_category": l.business_category,
                "district": l.district,
                "result_label": l.result_label,
                "result_score": l.result_score,
                "created_at": l.created_at.isoformat() if l.created_at else None,
            }
            for l in logs
        ],
    }
