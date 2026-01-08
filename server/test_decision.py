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
# CASE 3: LOW-RISK BORROWER
# -------------------------------
print_divider("EDGE CASE: LARGE FARM, NO CREDIT HISTORY")

print_divider("EDGE CASE: LARGE FARM, NO CREDIT HISTORY")

edge_large_land_thin_file = enrich_input({
    "land_size_acres": 23,              # very large land
    "crop_type": "cotton",
    "irrigation": "assured",
    "soil_quality": "good",
    "yield_variance": 0.6,              # moderately high
    "rainfall_deviation": 20,
    "market_volatility": "high",        # cotton price risk
    "repayment_history": "none",        # thin-file borrower
    "loan_purpose": "productive",       # <-- COMMA WAS MISSING HERE
    "experience_years": 23
})

print(engine.assess(edge_large_land_thin_file))


print(engine.assess(edge_large_land_thin_file))

# Optional: see optimizer behavior
result = engine.assess(edge_large_land_thin_file)
if result["decision"] != "APPROVE":
    optimized = engine.optimize_loan_amount(
        input_data=edge_large_land_thin_file,
        requested_amount=150000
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
