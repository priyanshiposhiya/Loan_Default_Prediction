import json
import os

from flask import Flask, jsonify, request
from flask_cors import CORS
import joblib
import numpy as np

from utils.preprocessing import preprocess_input


# ==========================================
# PATHS & CONFIGURATION
# ==========================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "model")
METRICS_PATH = os.path.join(MODEL_DIR, "model_metrics.json")

FEATURE_LABELS = {
    "InterestRate": ("Interest Rate APR", "Cost of borrowing & monetary risk"),
    "Age": ("Applicant Age", "Demographic life-stage stability"),
    "Income": ("Annual Income", "Repayment capacity & gross earnings"),
    "LoanAmount": ("Requested Loan Amount", "Total principal capital at risk"),
    "MonthsEmployed": ("Employment Tenure", "Continuous employment stability"),
    "CreditScore": ("Credit Score (FICO)", "Primary creditworthiness indicator"),
    "DTIRatio": ("Debt-to-Income (DTI)", "Existing debt obligations vs earnings"),
    "LoanTerm": ("Loan Duration Term", "Amortization window & timeline"),
    "LoanPurpose": ("Loan Purpose", "Capital allocation category"),
    "Education": ("Education Level", "Educational attainment profile"),
    "NumCreditLines": ("Active Credit Lines", "Credit accounts currently open"),
    "EmploymentType": ("Employment Status", "Full-time, part-time, or contract"),
    "MaritalStatus": ("Marital Status", "Household structural profile"),
    "HasMortgage": ("Existing Mortgage", "Real estate lien obligation"),
    "HasDependents": ("Dependents", "Household financial obligations"),
    "HasCoSigner": ("Co-Signer Guarantee", "Secondary guarantor commitment"),
}

FEATURE_KEYS = [
    "Age", "Income", "LoanAmount", "CreditScore", "MonthsEmployed",
    "NumCreditLines", "InterestRate", "LoanTerm", "DTIRatio", "Education",
    "EmploymentType", "MaritalStatus", "HasMortgage", "HasDependents",
    "LoanPurpose", "HasCoSigner",
]


# ==========================================
# CREATE FLASK APP
# ==========================================

app = Flask(__name__)
CORS(app)


# ==========================================
# LOAD MODEL FILES & METRICS
# ==========================================

model = joblib.load(os.path.join(MODEL_DIR, "model.pkl"))
scaler = joblib.load(os.path.join(MODEL_DIR, "scaler.pkl"))
encoders = joblib.load(os.path.join(MODEL_DIR, "encoders.pkl"))


def load_model_metrics():
    if os.path.exists(METRICS_PATH):
        with open(METRICS_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    return None


def build_feature_drivers(data, metrics):
    """Build sorted feature attribution list for any trained classifier type."""
    base_importances = {}

    if hasattr(model, "feature_importances_"):
        raw = np.asarray(model.feature_importances_, dtype=float)
        total = float(raw.sum()) or 1.0
        for key, imp in zip(FEATURE_KEYS, raw):
            base_importances[key] = round(float(imp / total) * 100.0, 1)
    elif hasattr(model, "coef_"):
        raw = np.abs(np.asarray(model.coef_, dtype=float)).ravel()
        total = float(raw.sum()) or 1.0
        for key, imp in zip(FEATURE_KEYS, raw):
            base_importances[key] = round(float(imp / total) * 100.0, 1)
    elif metrics and metrics.get("feature_importances"):
        for item in metrics["feature_importances"]:
            base_importances[item["key"]] = round(float(item["importance"]), 1)

    feature_drivers = []
    for key in FEATURE_KEYS:
        title, desc = FEATURE_LABELS.get(key, (key, ""))
        data_key = "creditLines" if key == "NumCreditLines" else key[0].lower() + key[1:]
        feature_drivers.append({
            "key": key,
            "name": title,
            "description": desc,
            "importance": base_importances.get(key, round(100.0 / len(FEATURE_KEYS), 1)),
            "value": str(data.get(data_key, data.get(key, ""))),
        })

    feature_drivers.sort(key=lambda x: x["importance"], reverse=True)
    return feature_drivers


# ==========================================
# HOME
# ==========================================

@app.route("/", methods=["GET"])
def home():
    metrics = load_model_metrics()
    selected = metrics.get("selected_model") if metrics else None
    return jsonify({
        "message": "Loan Default Prediction API is running",
        "selected_model": selected,
    })


# ==========================================
# HEALTH CHECK
# ==========================================

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "success",
        "message": "Backend is working",
    })


# ==========================================
# TRAINED MODELS COMPARISON & SELECTED MODEL
# ==========================================

@app.route("/api/models", methods=["GET"])
def get_models():
    metrics = load_model_metrics()
    if not metrics:
        return jsonify({
            "status": "error",
            "message": "Model metrics file not found. Run training/train_model.py first.",
        }), 404

    return jsonify({
        "status": "success",
        **metrics,
    })


# ==========================================
# PREDICTION
# ==========================================

def predict_with_probs(features):
    """Return predicted class and [p0, p1] probabilities for any classifier."""
    pred = model.predict(features)[0]
    if hasattr(model, "predict_proba"):
        probs = model.predict_proba(features)[0]
    elif hasattr(model, "decision_function"):
        score = float(np.asarray(model.decision_function(features)).ravel()[0])
        p1 = 1.0 / (1.0 + np.exp(-score))
        probs = np.array([1.0 - p1, p1])
    else:
        probs = np.array([1.0, 0.0]) if int(pred) == 0 else np.array([0.0, 1.0])
    return pred, probs


@app.route("/api/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()
        print("Received data:")
        print(data)

        input_scaled = preprocess_input(data, encoders, scaler)

        prediction, probabilities = predict_with_probs(input_scaled)
        default_probability = probabilities[1] * 100

        metrics = load_model_metrics()
        selected_model = metrics.get("selected_model") if metrics else None
        feature_drivers = build_feature_drivers(data, metrics)

        return jsonify({
            "status": "success",
            "prediction": int(prediction),
            "risk_percentage": round(float(default_probability), 2),
            "confidence": round(float(max(probabilities)) * 100, 2),
            "selected_model": selected_model,
            "feature_drivers": feature_drivers,
        })

    except Exception as e:
        print("Prediction Error:")
        print(str(e))
        return jsonify({
            "status": "error",
            "message": str(e),
        }), 500


# ==========================================
# BATCH PREDICTION FOR FUTURE DATASETS
# ==========================================

@app.route("/api/predict-batch", methods=["POST"])
def predict_batch():
    try:
        body = request.get_json()
        records = body if isinstance(body, list) else body.get("records", [])

        if not records:
            return jsonify({"status": "error", "message": "No records provided"}), 400

        results = []
        for row in records:
            scaled = preprocess_input(row, encoders, scaler)
            pred, prob = predict_with_probs(scaled)
            results.append({
                "prediction": int(pred),
                "risk_percentage": round(float(prob[1]) * 100, 2),
                "confidence": round(float(max(prob)) * 100, 2),
            })

        return jsonify({
            "status": "success",
            "total_evaluated": len(results),
            "predictions": results,
        })

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


# ==========================================
# RUN SERVER
# ==========================================

if __name__ == "__main__":
    app.run(
        debug=True,
        host="127.0.0.1",
        port=5000,
    )
