"""
Gaussian Naive Bayes Reasoning Engine for SmartLoan AI.
Handles synthetic data generation, model training, persistence via Joblib,
probability prediction, and feature log-likelihood attribution.
"""
import os
import joblib
import numpy as np
import pandas as pd
from datetime import datetime
from typing import Dict, Any, Tuple, List, Optional
from sklearn.naive_bayes import GaussianNB
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix
)
from backend.config import settings
from backend.ai.financial_calculations import compute_all_financial_metrics

TARGET_CLASSES = [
    "Strong Candidate",
    "Conditional Candidate",
    "Further Review Required"
]

FEATURE_COLS = [
    "monthly_income",
    "credit_score",
    "age",
    "employment_duration",
    "existing_emi",
    "household_expenses",
    "loan_amount",
    "loan_tenure",
    "interest_rate",
    "previous_default",
    "employment_type_val",
    "proposed_emi",
    "existing_dti",
    "projected_dti",
    "disposable_income"
]


class BayesianLoanModel:
    """
    Gaussian Naive Bayes classifier trained on synthetic financial data.
    Provides class probabilities P(Class | Financial Profile).
    """

    def __init__(self, model_path: Optional[str] = None):
        self.model_path = model_path or settings.MODEL_PATH
        self.dataset_path = settings.DATASET_PATH
        self.model: Optional[GaussianNB] = None
        self.training_metadata: Dict[str, Any] = {}
        self.load_or_train()

    def generate_synthetic_dataset(self, n_samples: int = 6000, random_state: int = 42) -> pd.DataFrame:
        """
        Generates realistic synthetic loan applicant profiles.
        Synthetic dataset contains >= 5,000 records with realistic correlations.
        """
        np.random.seed(random_state)
        
        # Demographic & Employment
        age = np.random.randint(21, 65, size=n_samples)
        employment_type = np.random.choice(["Salaried", "Self-employed"], size=n_samples, p=[0.70, 0.30])
        employment_duration = np.round(np.random.exponential(scale=3.5, size=n_samples) + 0.5, 1)
        employment_duration = np.clip(employment_duration, 0.2, 35.0)

        # Income distributions (log-normal distribution reflective of INR salaries)
        raw_income = np.random.lognormal(mean=10.8, sigma=0.6, size=n_samples)
        monthly_income = np.clip(np.round(raw_income, -2), 18000, 450000)

        # Credit Score (mixture of prime, near-prime, and subprime)
        cs_prime = np.random.normal(loc=780, scale=40, size=int(n_samples * 0.55))
        cs_near = np.random.normal(loc=680, scale=35, size=int(n_samples * 0.30))
        cs_sub = np.random.normal(loc=540, scale=60, size=n_samples - len(cs_prime) - len(cs_near))
        credit_score = np.concatenate([cs_prime, cs_near, cs_sub])
        np.random.shuffle(credit_score)
        credit_score = np.clip(np.round(credit_score), 300, 900).astype(int)

        # Previous default risk (correlated with low credit score)
        default_prob = np.where(credit_score < 620, 0.45, np.where(credit_score < 700, 0.12, 0.02))
        previous_default = (np.random.rand(n_samples) < default_prob).astype(int)

        # Existing Monthly EMI (proportional to income with noise)
        existing_emi_ratio = np.random.beta(a=2, b=6, size=n_samples) * 0.60
        existing_emi = np.round(monthly_income * existing_emi_ratio, -2)

        # Household Expenses (base living cost + fraction of income)
        household_expenses = np.round(12000 + monthly_income * np.random.uniform(0.15, 0.35, size=n_samples), -2)

        # Requested Loan Amount & Tenure
        # Usually between 2x and 30x monthly income
        loan_multiplier = np.random.uniform(3, 25, size=n_samples)
        loan_amount = np.clip(np.round(monthly_income * loan_multiplier, -3), 50000, 15000000)
        loan_tenure = np.random.choice([1, 2, 3, 5, 7, 10, 15, 20], size=n_samples, p=[0.05, 0.10, 0.15, 0.30, 0.15, 0.10, 0.10, 0.05])
        interest_rate = np.round(np.random.uniform(8.5, 14.5, size=n_samples), 2)

        # Compute derived financial features for each record
        proposed_emis = []
        existing_dtis = []
        projected_dtis = []
        disposable_incomes = []

        for i in range(n_samples):
            mets = compute_all_financial_metrics(
                monthly_income=float(monthly_income[i]),
                existing_emi=float(existing_emi[i]),
                household_expenses=float(household_expenses[i]),
                loan_amount=float(loan_amount[i]),
                tenure_years=float(loan_tenure[i]),
                interest_rate=float(interest_rate[i])
            )
            proposed_emis.append(mets["proposed_emi"])
            existing_dtis.append(mets["existing_dti"])
            projected_dtis.append(mets["projected_dti"])
            disposable_incomes.append(mets["disposable_income"])

        # Target classification logic for realistic labels
        target_labels = []
        for i in range(n_samples):
            cs = credit_score[i]
            p_dti = projected_dtis[i]
            prev_def = previous_default[i]
            disp = disposable_incomes[i]
            emp_dur = employment_duration[i]

            # High risk condition
            if prev_def == 1 or cs < 630 or p_dti > 52.0 or disp <= 0:
                target_labels.append("Further Review Required")
            # Strong candidate condition
            elif cs >= 750 and p_dti <= 38.0 and emp_dur >= 2.0 and disp > 15000:
                target_labels.append("Strong Candidate")
            # Borderline / Conditional condition
            else:
                target_labels.append("Conditional Candidate")

        df = pd.DataFrame({
            "age": age,
            "employment_type": employment_type,
            "employment_type_val": np.where(employment_type == "Salaried", 0, 1),
            "employment_duration": employment_duration,
            "monthly_income": monthly_income,
            "credit_score": credit_score,
            "previous_default": previous_default,
            "existing_emi": existing_emi,
            "household_expenses": household_expenses,
            "loan_amount": loan_amount,
            "loan_tenure": loan_tenure,
            "interest_rate": interest_rate,
            "proposed_emi": proposed_emis,
            "existing_dti": existing_dtis,
            "projected_dti": projected_dtis,
            "disposable_income": disposable_incomes,
            "eligibility_class": target_labels
        })

        return df

    def train_and_evaluate(self, df: Optional[pd.DataFrame] = None) -> Dict[str, Any]:
        """
        Trains Gaussian Naive Bayes on the dataset, evaluates metrics,
        and saves the serialized model with metadata.
        """
        if df is None:
            if os.path.exists(self.dataset_path):
                df = pd.read_csv(self.dataset_path)
            else:
                df = self.generate_synthetic_dataset(n_samples=6000)
                os.makedirs(os.path.dirname(self.dataset_path), exist_ok=True)
                df.to_csv(self.dataset_path, index=False)

        X = df[FEATURE_COLS]
        y = df["eligibility_class"]

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.20, random_state=42, stratify=y
        )

        model = GaussianNB(var_smoothing=1e-8)
        model.fit(X_train, y_train)

        y_pred = model.predict(X_test)

        acc = float(accuracy_score(y_test, y_pred))
        prec = float(precision_score(y_test, y_pred, average="weighted", zero_division=0))
        rec = float(recall_score(y_test, y_pred, average="weighted", zero_division=0))
        f1 = float(f1_score(y_test, y_pred, average="weighted", zero_division=0))

        # Class-specific metrics
        class_labels = sorted(list(set(y)))
        cm = confusion_matrix(y_test, y_pred, labels=class_labels).tolist()

        prec_per_class = precision_score(y_test, y_pred, average=None, labels=class_labels, zero_division=0).tolist()
        rec_per_class = recall_score(y_test, y_pred, average=None, labels=class_labels, zero_division=0).tolist()
        f1_per_class = f1_score(y_test, y_pred, average=None, labels=class_labels, zero_division=0).tolist()

        class_metrics = {}
        for idx, c_name in enumerate(class_labels):
            class_metrics[c_name] = {
                "precision": round(float(prec_per_class[idx]), 4),
                "recall": round(float(rec_per_class[idx]), 4),
                "f1_score": round(float(f1_per_class[idx]), 4),
            }

        metadata = {
            "model_name": "Gaussian Naive Bayes (GaussianNB)",
            "algorithm": "Gaussian Naive Bayes with Prior Estimation",
            "feature_columns": FEATURE_COLS,
            "classes": class_labels,
            "dataset_size": len(df),
            "training_records": len(X_train),
            "testing_records": len(X_test),
            "accuracy": round(acc, 4),
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1_score": round(f1, 4),
            "confusion_matrix": cm,
            "class_metrics": class_metrics,
            "last_trained_timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
        }

        self.model = model
        self.training_metadata = metadata

        # Save model and metadata via Joblib
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        joblib.dump({"model": model, "metadata": metadata}, self.model_path)

        return metadata

    def load_or_train(self):
        """
        Loads the trained model from disk, or triggers training if absent.
        """
        if os.path.exists(self.model_path):
            try:
                saved = joblib.load(self.model_path)
                self.model = saved["model"]
                self.training_metadata = saved["metadata"]
                return
            except Exception:
                pass
        
        # Train fresh model
        self.train_and_evaluate()

    def predict(self, feature_dict: Dict[str, Any]) -> Dict[str, Any]:
        """
        Calculates Gaussian Naive Bayes class probabilities for an applicant.
        """
        if self.model is None:
            self.load_or_train()

        # Build feature vector
        emp_type_val = 0 if feature_dict.get("employment_type", "Salaried") == "Salaried" else 1
        prev_def_val = 1 if feature_dict.get("previous_default", False) else 0

        vec = [
            float(feature_dict.get("monthly_income", 0.0)),
            float(feature_dict.get("credit_score", 300)),
            float(feature_dict.get("age", 25)),
            float(feature_dict.get("employment_duration", 1.0)),
            float(feature_dict.get("existing_emi", 0.0)),
            float(feature_dict.get("household_expenses", 0.0)),
            float(feature_dict.get("loan_amount", 0.0)),
            float(feature_dict.get("loan_tenure", 1.0)),
            float(feature_dict.get("interest_rate", 10.5)),
            float(prev_def_val),
            float(emp_type_val),
            float(feature_dict.get("proposed_emi", 0.0)),
            float(feature_dict.get("existing_dti", 0.0)),
            float(feature_dict.get("projected_dti", 0.0)),
            float(feature_dict.get("disposable_income", 0.0))
        ]

        X_in = pd.DataFrame([vec], columns=FEATURE_COLS)
        probs = self.model.predict_proba(X_in)[0]
        classes = list(self.model.classes_)

        prob_dict = {}
        for cls_name, prob in zip(classes, probs):
            prob_dict[cls_name] = round(float(prob), 4)

        pred_idx = int(np.argmax(probs))
        predicted_class = classes[pred_idx]
        confidence = round(float(probs[pred_idx]) * 100.0, 1)

        # Approximate feature contribution (Z-score deviation from class mean)
        feature_contributions = []
        if hasattr(self.model, "theta_") and hasattr(self.model, "var_"):
            # theta_[pred_idx] is class mean, var_[pred_idx] is variance
            means = self.model.theta_[pred_idx]
            vars_ = self.model.var_[pred_idx]
            stds = np.sqrt(vars_)

            for i, col in enumerate(FEATURE_COLS):
                val = vec[i]
                z_score = (val - means[i]) / (stds[i] + 1e-8)
                feature_contributions.append({
                    "feature": col,
                    "applicant_value": round(val, 2),
                    "class_mean": round(float(means[i]), 2),
                    "standard_deviations": round(float(z_score), 2),
                    "alignment": "Consistent" if abs(z_score) <= 1.5 else "Outlier/Divergent"
                })

        return {
            "predicted_class": predicted_class,
            "confidence_score": confidence,
            "class_probabilities": prob_dict,
            "feature_contributions": feature_contributions,
            "model_algorithm": "Gaussian Naive Bayes (GaussianNB)"
        }

    def get_metrics(self) -> Dict[str, Any]:
        """
        Returns cached or latest model performance metrics.
        """
        if not self.training_metadata:
            self.load_or_train()
        return self.training_metadata


bayesian_model = BayesianLoanModel()
