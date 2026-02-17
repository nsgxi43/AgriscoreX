from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from fastapi.middleware.cors import CORSMiddleware
from enum import Enum

from model.decision_engine import DecisionEngine
from context.region_profiles import REGION_CONTEXT
from context.crop_season_rules import get_crop_season_risk
from context.farmer_db import get_farmer_history
from booster.credit_booster import CreditBooster


# =====================================================
# App Config
# =====================================================
app = FastAPI(
    title="AgriScore API",
    description="Smart Agricultural Credit Assessment API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =====================================================
# Engine Init
# =====================================================
try:
    engine = DecisionEngine()
    booster = CreditBooster(engine)
except Exception as e:
    print(f"Engine init error: {e}")
    engine = None
    booster = None


# =====================================================
# Enums (STRICT INPUT CONTROL)
# =====================================================
class CropType(str, Enum):
    rice = "rice"
    wheat = "wheat"
    maize = "maize"
    cotton = "cotton"
    pulses = "pulses"
    millets = "millets"

class IrrigationType(str, Enum):
    assured = "assured"
    partial = "partial"
    rainfed = "rainfed"

class LoanPurpose(str, Enum):
    productive = "productive"
    semi = "semi"
    consumption = "consumption"


# =====================================================
# Request Schema (BUG FIX LIVES HERE)
# =====================================================
class AssessmentRequest(BaseModel):
    farmer_id: str = Field(..., min_length=3)

    land_size_acres: float = Field(
        ..., gt=0, le=1000,
        description="Land size must be > 0"
    )

    experience_years: int = Field(
        ..., ge=0, le=60
    )

    loan_amount: int = Field(
        ..., gt=0, le=1_000_000
    )

    crop_type: CropType
    irrigation: IrrigationType
    loan_purpose: LoanPurpose
    location: str = Field(..., min_length=2)


# =====================================================
# API Endpoint
# =====================================================
@app.post("/assess")
async def assess_credit(data: AssessmentRequest):

    if not engine:
        raise HTTPException(status_code=500, detail="Decision Engine not initialized")

    # --- Normalize Location ---
    city_key = data.location.title()
    if city_key not in REGION_CONTEXT:
        raise HTTPException(
            status_code=400,
            detail=f"Location '{data.location}' not supported"
        )

    region_data = REGION_CONTEXT[city_key]

    # --- Repayment History (Mock DB) ---
    repayment_history = get_farmer_history(data.farmer_id)
    if repayment_history is None:
        raise HTTPException(
            status_code=400,
            detail=f"Farmer ID '{data.farmer_id}' not found"
        )

    # --- Crop Season Risk ---
    CURRENT_SEASON = "kharif"
    crop_season_risk = get_crop_season_risk(data.crop_type.value, CURRENT_SEASON)

    # --- Safe Derived Metrics ---
    loan_amount_per_acre = data.loan_amount / data.land_size_acres
    loan_to_experience_ratio = (
        data.loan_amount / data.experience_years
        if data.experience_years > 0 else data.loan_amount
    )

    # --- Model Input ---
    model_input = {
        "land_size_acres": data.land_size_acres,
        "crop_type": data.crop_type.value,
        "irrigation": data.irrigation.value,
        "soil_quality": region_data["soil_quality"],
        "yield_variance": region_data["yield_variance"],
        "rainfall_deviation": region_data["rainfall_deviation"],
        "market_volatility": region_data["market_volatility"],
        "repayment_history": repayment_history,
        "loan_purpose": data.loan_purpose.value,
        "experience_years": data.experience_years,
        "loan_amount": data.loan_amount,
        "loan_amount_per_acre": loan_amount_per_acre,
        "loan_to_experience_ratio": loan_to_experience_ratio,
        "crop_season_risk": crop_season_risk
    }

    # --- Run Decision Engine ---
    decision = engine.assess(model_input)

    # --- City → State Map ---
    CITY_TO_STATE = {
        "Hassan": "Karnataka",
        "Raichur": "Karnataka",
        "Mandya": "Karnataka",
        "Guntur": "Andhra Pradesh",
        "Nashik": "Maharashtra",
        "Ludhiana": "Punjab",
        "Karnal": "Haryana",
        "Thanjavur": "Tamil Nadu",
        "Vidisha": "Madhya Pradesh",
        "Nizamabad": "Telangana"
    }

    response = {
        "decision": decision,
        "input_summary": {
            **model_input,
            "farmer_id": data.farmer_id,
            "city": city_key,
            "state": CITY_TO_STATE.get(city_key, "Unknown")
        },
        "loan_amount": data.loan_amount,
        "optimized_plan": None,
        "credit_booster": []
    }

    # --- Loan Optimizer ---
    if decision["decision"] != "APPROVE":
        response["optimized_plan"] = engine.optimize_loan_amount(
            input_data=model_input,
            requested_amount=data.loan_amount
        )

    # --- Credit Booster ---
    try:
        response["credit_booster"] = booster.suggest_improvements(model_input)
    except Exception as e:
        print(f"Booster error: {e}")

    return response


# =====================================================
# Health Check
# =====================================================
@app.get("/")
def health_check():
    return {"status": "AgriScore API Running"}
