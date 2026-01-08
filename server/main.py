from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from model.decision_engine import DecisionEngine
from context.region_profiles import REGION_CONTEXT
from context.crop_season_rules import get_crop_season_risk
from context.farmer_db import get_farmer_history
from booster.credit_booster import CreditBooster

app = FastAPI()

# Allow CORS for frontend interaction
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Engine and Booster
# Ensure model.pkl exists (it should, based on file listing)
try:
    engine = DecisionEngine()
    booster = CreditBooster(engine)
except Exception as e:
    print(f"Error initializing engine/booster: {e}")
    # Fallback/Empty for build safety, but will fail requests if models missing
    engine = None
    booster = None

class AssessmentRequest(BaseModel):
    farmer_id: str
    land_size_acres: float
    crop_type: str
    irrigation: str
    loan_purpose: str
    experience_years: int
    location: str
    loan_amount: int

def normalize_loan_purpose(user_choice):
    mapping = {
        "agri_input": "productive",
        "agri_investment": "productive"
    }
    # Fallback just in case, though frontend is restricted
    return mapping.get(user_choice, "productive")

@app.post("/assess")
async def assess_credit(data: AssessmentRequest):
    print(f"📥 [Backend] Received Request: {data}")

    if not engine:
        print("❌ [Backend] Engine is NOT initialized!")
        raise HTTPException(status_code=500, detail="Decision Engine not initialized")

    # 1. Normalize Inputs
    city_key = data.location.title() # e.g. "raichur" -> "Raichur"
    print(f"📍 [Backend] Normalized City: {city_key}")
    
    if city_key not in REGION_CONTEXT:
        print(f"❌ [Backend] City {city_key} not found in REGION_CONTEXT")
        raise HTTPException(status_code=400, detail=f"Location '{data.location}' not supported.")

    region_data = REGION_CONTEXT[city_key]
    print(f"🌍 [Backend] Region Data: {region_data}")
    
    # 2. Fetch Repayment History
    repayment_history = get_farmer_history(data.farmer_id)
    print(f"👤 [Backend] Farmer ID: {data.farmer_id} | History: {repayment_history}")

    # 3. Calculate Season Risk (Hardcoded 'kharif' as per demo script context)
    CURRENT_SEASON = "kharif" 
    crop_season_risk = get_crop_season_risk(data.crop_type, CURRENT_SEASON)

    # 4. Construct Enrichment Payload
    # This must match the schema expected by the model (same keys as used in training/test_decision)
    model_input = {
        "land_size_acres": data.land_size_acres,
        "crop_type": data.crop_type.lower(),
        "irrigation": data.irrigation.lower(),
        "soil_quality": region_data["soil_quality"],
        "yield_variance": region_data["yield_variance"],
        "rainfall_deviation": region_data["rainfall_deviation"],
        "market_volatility": region_data["market_volatility"],
        "repayment_history": repayment_history,
        "loan_purpose": data.loan_purpose.lower(),
        "experience_years": data.experience_years,
        # Derived
        "crop_season_risk": crop_season_risk
    }
    
    print(f"🤖 [Backend] FINAL MODEL INPUT: {model_input}")

    # 5. Run Assessment
    assessment_result = engine.assess(model_input)
    
    response = {
        "decision": assessment_result,
        "input_summary": model_input,
        "optimized_plan": None,
        "credit_booster": []
    }

    # 6. Optimize if needed
    if assessment_result["decision"] != "APPROVE":
        optimized = engine.optimize_loan_amount(
            input_data=model_input,
            requested_amount=data.loan_amount
        )
        response["optimized_plan"] = optimized

    # 7. Credit Booster Suggestions
    # Only useful if there is risk (decision isn't perfect or just to show improvements)
    # Usually we show suggestions to help them improve score regardless
    try:
        suggestions = booster.suggest_improvements(model_input)
        response["credit_booster"] = suggestions
    except Exception as e:
        print(f"Booster error: {e}")
        response["credit_booster"] = []

    return response

@app.get("/")
def health_check():
    return {"status": "AgriScore API Running"}
