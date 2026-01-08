from model.decision_engine import DecisionEngine
from context.region_profiles import REGION_CONTEXT
from context.crop_season_rules import get_crop_season_risk
from booster.credit_booster import CreditBooster

# Hardcode season for demo
CURRENT_SEASON = "kharif"

def enrich_input(user_input):
    """
    Adds derived crop_season_risk to user input
    """
    crop = user_input["crop_type"]
    user_input["crop_season_risk"] = get_crop_season_risk(crop, CURRENT_SEASON)
    return user_input


def print_divider(title):
    print("\n" + "="*20)
    print(title)
    print("="*20)


engine = DecisionEngine()

# -------------------------------
# CASE 1: HIGH-RISK BORROWER
# -------------------------------
print_divider("HIGH RISK BORROWER")

high_risk_input = enrich_input({
    "land_size_acres": 1.2,
    "crop_type": "wheat",   # ❌ wheat in kharif → high risk
    "irrigation": "rainfed",
    "soil_quality": REGION_CONTEXT["Raichur"]["soil_quality"],
    "yield_variance": REGION_CONTEXT["Raichur"]["yield_variance"],
    "rainfall_deviation": REGION_CONTEXT["Raichur"]["rainfall_deviation"],
    "market_volatility": REGION_CONTEXT["Raichur"]["market_volatility"],
    "repayment_history": "poor",
    "loan_purpose": "consumption",
    "experience_years": 2
})

result = engine.assess(high_risk_input)
print("Decision Result:", result)

if result["decision"] != "APPROVE":
    optimized = engine.optimize_loan_amount(
        input_data=high_risk_input,
        requested_amount=50000
    )
    print("Loan Optimizer Output:", optimized)

# -------------------------------
# CASE 2: MODERATE-RISK BORROWER
# -------------------------------
print_divider("MODERATE RISK BORROWER")

moderate_input = enrich_input({
    "land_size_acres": 2.5,
    "crop_type": "rice",    # ✔ rice in kharif → low risk
    "irrigation": "partial",
    "soil_quality": REGION_CONTEXT["Hassan"]["soil_quality"],
    "yield_variance": 0.5,
    "rainfall_deviation": REGION_CONTEXT["Hassan"]["rainfall_deviation"],
    "market_volatility": REGION_CONTEXT["Hassan"]["market_volatility"],
    "repayment_history": "mixed",
    "loan_purpose": "agri",
    "experience_years": 6
})

result = engine.assess(moderate_input)
print("Decision Result:", result)

if result["decision"] != "APPROVE":
    optimized = engine.optimize_loan_amount(
        input_data=moderate_input,
        requested_amount=50000
    )
    print("Loan Optimizer Output:", optimized)

# -------------------------------
# CASE 3: LOW-RISK BORROWER
# -------------------------------
print_divider("LOW RISK BORROWER")

low_risk_input = enrich_input({
    "land_size_acres": 4.5,
    "crop_type": "rice",    # ✔ rice in kharif
    "irrigation": "assured",
    "soil_quality": REGION_CONTEXT["Mandya"]["soil_quality"],
    "yield_variance": 0.2,
    "rainfall_deviation": REGION_CONTEXT["Mandya"]["rainfall_deviation"],
    "market_volatility": REGION_CONTEXT["Mandya"]["market_volatility"],
    "repayment_history": "good",
    "loan_purpose": "productive",
    "experience_years": 15
})

result = engine.assess(low_risk_input)
print("Decision Result:", result)

if result["decision"] != "APPROVE":
    optimized = engine.optimize_loan_amount(
        input_data=low_risk_input,
        requested_amount=50000
    )
    print("Loan Optimizer Output:", optimized)

# -------------------------------
# CREDIT BOOSTER
# -------------------------------
print("\n====================")
print("CREDIT BOOSTER")
print("====================")

booster = CreditBooster(engine)

suggestions = booster.suggest_improvements(high_risk_input)

for s in suggestions:
    print(s)
