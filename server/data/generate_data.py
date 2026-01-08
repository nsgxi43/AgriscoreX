import random
import csv

NUM_ROWS = 1000

CROP_TYPES = ["rice", "wheat", "maize", "cotton", "pulses", "millets"]
SEASONS = ["kharif", "rabi"]

IRRIGATION = ["rainfed", "partial", "assured"]
SOIL = ["poor", "average", "good"]
MARKET_VOL = ["low", "medium", "high"]
REPAYMENT = ["good", "mixed", "poor", "none"]
PURPOSE = ["productive", "semi", "consumption"]

# -----------------------------
# Crop–Season Suitability Rules
# -----------------------------
CROP_SEASON_MAP = {
    "rice": ["kharif", "rabi"],
    "wheat": ["rabi"],
    "maize": ["kharif", "rabi"],
    "cotton": ["kharif"],
    "pulses": ["kharif", "rabi"],
    "millets": ["kharif"]
}

def get_crop_season_risk(crop, season):
    allowed = CROP_SEASON_MAP.get(crop, [])
    if season in allowed:
        return "low"
    return "high"


def compute_default_risk(row):
    risk = 0

    if row["land_size_acres"] < 1.0:
        risk += 1
    if row["crop_season_risk"] == "high":
        risk += 1
    if row["irrigation"] == "rainfed":
        risk += 1
    if row["soil_quality"] == "poor":
        risk += 1
    if row["yield_variance"] > 0.6:
        risk += 1
    if row["rainfall_deviation"] > 25:
        risk += 1
    if row["market_volatility"] == "high":
        risk += 1
    if row["repayment_history"] in ["poor", "none"]:
        risk += 1
    if row["loan_purpose"] == "consumption":
        risk += 1
    if row["experience_years"] < 3:
        risk += 1

    return 1 if risk >= 5 else 0


rows = []

for _ in range(NUM_ROWS):
    crop = random.choice(CROP_TYPES)
    season = random.choice(SEASONS)

    row = {
        "land_size_acres": round(random.uniform(0.5, 5.0), 2),
        "crop_type": crop,                     
        "crop_season_risk": get_crop_season_risk(crop, season),
        "irrigation": random.choice(IRRIGATION),
        "soil_quality": random.choice(SOIL),
        "yield_variance": round(random.uniform(0.1, 1.0), 2),
        "rainfall_deviation": random.randint(0, 40),
        "market_volatility": random.choice(MARKET_VOL),
        "repayment_history": random.choice(REPAYMENT),
        "loan_purpose": random.choice(PURPOSE),
        "experience_years": random.randint(0, 30)
    }

    row["default_risk"] = compute_default_risk(row)
    rows.append(row)

with open("farmers_train.csv", "w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=rows[0].keys())
    writer.writeheader()
    writer.writerows(rows)

print("Dataset generated: farmers_train.csv")
