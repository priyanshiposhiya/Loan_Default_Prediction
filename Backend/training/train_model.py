import json
import os
import time
from datetime import datetime, timezone

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import (
    AdaBoostClassifier,
    BaggingClassifier,
    RandomForestClassifier,
)
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier


# ==========================================
# PATHS & FEATURE CONFIG
# ==========================================

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJECT_ROOT = os.path.dirname(BASE_DIR)
DATA_PATH = os.path.join(BASE_DIR, "data", "Loan_default.csv")
MODEL_DIR = os.path.join(BASE_DIR, "model")
FRONTEND_METRICS_PATH = os.path.join(
    PROJECT_ROOT, "Frontend", "Loan_Default_Prediction", "src", "data", "modelMetrics.json"
)

CATEGORICAL_COLUMNS = [
    "Education",
    "EmploymentType",
    "MaritalStatus",
    "HasMortgage",
    "HasDependents",
    "LoanPurpose",
    "HasCoSigner",
]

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


# ==========================================
# 8 CLASSIFICATION MODELS
# ==========================================

def get_models():
    return [
        (
            "logistic_regression",
            "Logistic Regression",
            "Linear Model",
            LogisticRegression(max_iter=1000, random_state=42),
        ),
        (
            "knn",
            "K-Nearest Neighbors (KNN)",
            "Instance-Based",
            KNeighborsClassifier(n_neighbors=5, leaf_size=50),
        ),
        (
            "decision_tree",
            "Decision Tree",
            "Tree-Based",
            DecisionTreeClassifier(max_depth=10, random_state=42),
        ),
        (
            "random_forest",
            "Random Forest",
            "Tree Ensemble",
            RandomForestClassifier(n_estimators=40, max_depth=12, random_state=42),
        ),
        (
            "naive_bayes",
            "Naive Bayes (GaussianNB)",
            "Probabilistic",
            GaussianNB(),
        ),
        (
            "svc",
            "Support Vector Classification (SVC)",
            "Support Vector Machine",
            SVC(kernel="rbf", C=1.0, random_state=42),
        ),
        (
            "bagging",
            "Bagging Classifier",
            "Bagging Ensemble",
            # scikit-learn 1.9 uses `estimator=` (renamed from `base_estimator=`)
            BaggingClassifier(
                estimator=DecisionTreeClassifier(),
                n_estimators=5,
                random_state=42,
            ),
        ),
        (
            "adaboost",
            "Boosting (AdaBoost)",
            "Boosting Ensemble",
            AdaBoostClassifier(n_estimators=40, random_state=42),
        ),
    ]


def get_feature_importances(model, feature_names, X_test, y_test):
    """Extract normalized feature importances (%) for the selected model."""
    if hasattr(model, "feature_importances_"):
        raw = np.asarray(model.feature_importances_, dtype=float)
    elif hasattr(model, "coef_"):
        raw = np.abs(np.asarray(model.coef_, dtype=float)).ravel()
    else:
        sample = min(3000, len(X_test))
        perm = permutation_importance(
            model, X_test[:sample], y_test[:sample], n_repeats=3, random_state=42
        )
        raw = np.maximum(perm.importances_mean, 0.0)

    total = float(raw.sum()) or 1.0
    normalized = (raw / total) * 100.0

    drivers = []
    for key, imp in zip(feature_names, normalized):
        title, desc = FEATURE_LABELS.get(key, (key, ""))
        drivers.append({
            "key": key,
            "name": title,
            "description": desc,
            "importance": round(float(imp), 2),
        })

    drivers.sort(key=lambda item: item["importance"], reverse=True)
    return drivers


def main():
    # 1. Load & prepare dataset
    df = pd.read_csv(DATA_PATH)
    print(f"Dataset loaded: {df.shape}", flush=True)

    if "LoanID" in df.columns:
        df = df.drop("LoanID", axis=1)

    X = df.drop("Default", axis=1).copy()
    y = df["Default"].copy()
    feature_names = list(X.columns)

    # 2. Train / test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # 3. Encode categorical columns & scale features
    encoders = {}
    for col in CATEGORICAL_COLUMNS:
        encoder = LabelEncoder()
        X_train[col] = encoder.fit_transform(X_train[col].astype(str))
        X_test[col] = encoder.transform(X_test[col].astype(str))
        encoders[col] = encoder

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # 4. Train and evaluate all 8 models
    models = get_models()
    results = []
    trained = {}

    print(f"\nTraining {len(models)} classification models...\n", flush=True)
    print(f"{'Model':<38} {'Accuracy':>9} {'ROC-AUC':>9} {'F1':>9} {'Time':>8}", flush=True)
    print("-" * 78, flush=True)

    for model_id, name, category, estimator in models:
        start = time.perf_counter()
        if model_id == "svc" and len(X_train_scaled) > 10000:
            # Exact RBF SVC is O(n^2-n^3); fit on a stratified 10k subset for tractability
            X_fit, _, y_fit, _ = train_test_split(
                X_train_scaled, y_train, train_size=10000, stratify=y_train, random_state=42
            )
            estimator.fit(X_fit, y_fit)
        else:
            estimator.fit(X_train_scaled, y_train)
        elapsed = time.perf_counter() - start

        y_pred = estimator.predict(X_test_scaled)
        if hasattr(estimator, "predict_proba"):
            y_score = estimator.predict_proba(X_test_scaled)[:, 1]
        else:
            y_score = estimator.decision_function(X_test_scaled)

        acc = accuracy_score(y_test, y_pred)
        roc_auc = roc_auc_score(y_test, y_score)
        prec = precision_score(y_test, y_pred, zero_division=0)
        rec = recall_score(y_test, y_pred, zero_division=0)
        f1 = f1_score(y_test, y_pred, zero_division=0)

        print(
            f"{name:<38} {acc * 100:>8.2f}% {roc_auc * 100:>8.2f}% {f1 * 100:>8.2f}% {elapsed:>7.2f}s",
            flush=True,
        )

        results.append({
            "id": model_id,
            "name": name,
            "category": category,
            "accuracy": round(acc * 100, 2),
            "roc_auc": round(roc_auc * 100, 2),
            "precision": round(prec * 100, 2),
            "recall": round(rec * 100, 2),
            "f1_score": round(f1 * 100, 2),
            "training_time_sec": round(elapsed, 2),
            "selected": False,
        })
        trained[model_id] = (estimator, y_pred)

    # 5. Select the model with the highest accuracy
    results.sort(key=lambda r: (r["accuracy"], r["roc_auc"], r["f1_score"]), reverse=True)
    best_entry = results[0]
    best_entry["selected"] = True
    best_model, best_y_pred = trained[best_entry["id"]]

    print("\n" + "=" * 78, flush=True)
    print(
        f"SELECTED MODEL: {best_entry['name']} "
        f"(Accuracy: {best_entry['accuracy']}%, ROC-AUC: {best_entry['roc_auc']}%)",
        flush=True,
    )
    print("=" * 78, flush=True)
    print("\nClassification Report:\n", classification_report(y_test, best_y_pred), flush=True)

    # 6. Save model artifacts & metrics JSON
    feature_importances = get_feature_importances(
        best_model, feature_names, X_test_scaled, y_test.to_numpy()
    )

    os.makedirs(MODEL_DIR, exist_ok=True)
    joblib.dump(best_model, os.path.join(MODEL_DIR, "model.pkl"))
    joblib.dump(scaler, os.path.join(MODEL_DIR, "scaler.pkl"))
    joblib.dump(encoders, os.path.join(MODEL_DIR, "encoders.pkl"))

    payload = {
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "selection_criterion": "Highest Test Accuracy",
        "selected_model": best_entry,
        "dataset_info": {
            "total_samples": int(len(df)),
            "train_samples": int(len(X_train)),
            "test_samples": int(len(X_test)),
            "num_features": len(feature_names),
            "target_column": "Default",
        },
        "feature_importances": feature_importances,
        "models": results,
    }

    with open(os.path.join(MODEL_DIR, "model_metrics.json"), "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)

    os.makedirs(os.path.dirname(FRONTEND_METRICS_PATH), exist_ok=True)
    with open(FRONTEND_METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)

    print("Saved model.pkl, scaler.pkl, encoders.pkl, and model_metrics.json", flush=True)


if __name__ == "__main__":
    main()
