import pickle
import pandas as pd

MODEL_PATH = "model/model.pkl"

APPROVE_THRESHOLD = 0.30
REVIEW_THRESHOLD  = 0.55
HARD_REJECT       = 0.85


class DecisionEngine:
    def __init__(self):
        with open(MODEL_PATH, "rb") as f:
            self.model = pickle.load(f)

    def predict_default_probability(self, input_data: dict) -> float:
        df = pd.DataFrame([input_data])
        return float(self.model.predict_proba(df)[0][1])

    def assess(self, input_data: dict):
        default_prob = self.predict_default_probability(input_data)

        # --- Decision policy ---
        if default_prob < APPROVE_THRESHOLD:
            decision = "APPROVE"
        elif default_prob < REVIEW_THRESHOLD:
            decision = "REVIEW"
        else:
            decision = "REJECT"

        # --- Explainability (descriptive, not causal) ---
        reasons = []
        if input_data.get("rainfall_deviation", 0) > 25:
            reasons.append("High rainfall deviation")
        if input_data.get("repayment_history") in ["poor", "none"]:
            reasons.append("Weak repayment history")
        if input_data.get("irrigation") == "rainfed":
            reasons.append("No assured irrigation")
        if input_data.get("crop_season_risk") == "high":
            reasons.append("Crop not suitable for current season")

        return {
            "decision": decision,
            "default_probability": round(default_prob, 3),
            "key_reasons": reasons
        }

    def optimize_loan_amount(self, input_data: dict, requested_amount: int):
        base_prob = self.predict_default_probability(input_data)

        # --- HARD STOP: borrower risk too high ---
        if base_prob >= HARD_REJECT:
            return {
                "optimized_amount": 0,
                "base_default_probability": round(base_prob, 3),
                "message": "Borrower risk exceeds bank tolerance"
            }

        # --- Policy-based exposure caps (EAD control) ---
        land_cap = input_data["land_size_acres"] * 60000
        exp_cap  = input_data["experience_years"] * 25000

        irrigation_cap = {
            "assured": 500000,
            "partial": 250000,
            "rainfed": 120000
        }.get(input_data["irrigation"], 100000)

        policy_cap = min(
            land_cap,
            exp_cap,
            irrigation_cap,
            500000  # global bank cap
        )

        approved_amount = min(requested_amount, policy_cap)

        return {
            "optimized_amount": approved_amount,
            "base_default_probability": round(base_prob, 3),
            "policy_constraints": {
                "land_cap": land_cap,
                "experience_cap": exp_cap,
                "irrigation_cap": irrigation_cap
            },
            "message": "Exposure adjusted using policy limits, not probability scaling"
        }
