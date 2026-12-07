import sys
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Ensure root directory is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.database import engine, Base, SessionLocal
from backend.routes.auth import router as auth_router
from backend.routes.admin import router as admin_router
from backend.routes.analysis import router as analysis_router
from backend.routes.intake import router as intake_router
from backend.routes.business_plan import router as plan_router
from backend.schemas import HealthCheckResponse
from backend.utils.auth import seed_default_admin
from src.prediction.predictor import DEFAULT_MODEL_DIR

# Create database tables if they do not exist
Base.metadata.create_all(bind=engine)

# Ensure default system administrator account (admin@rp.com) is seeded
with SessionLocal() as _seed_db:
    seed_default_admin(_seed_db)

app = FastAPI(
    title="SME360 AI Decision Support API",
    description="SME360 AI REST API for Sri Lankan SME Business Feasibility Prediction, Context-Aware Natural Language AI Intake Assistant, SHAP Attribution, TOPSIS Strategy Ranking, What-If Simulation, and Business Planning.",
    version="1.2.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(analysis_router)
app.include_router(intake_router)
app.include_router(plan_router)


@app.get("/api/health", response_model=HealthCheckResponse, tags=["Health"])
def health_check():
    rf_exists = os.path.exists(os.path.join(DEFAULT_MODEL_DIR, "random_forest.joblib"))
    prep_exists = os.path.exists(os.path.join(DEFAULT_MODEL_DIR, "preprocessor.joblib"))

    return {
        "status": "healthy",
        "component": "SME360 AI — Feasibility & Growth Decision Support Engine",
        "version": "1.2.0",
        "model_loaded": rf_exists and prep_exists
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)
