"""
Unit tests for Gaussian Naive Bayes Model and Hybrid Engine.
"""
import pytest
from backend.ai.bayesian_model import bayesian_model
from backend.ai.hybrid_engine import hybrid_decision_engine


def test_synthetic_data_generation():
    df = bayesian_model.generate_synthetic_dataset(n_samples=500)
    assert len(df) == 500
    assert "credit_score" in df.columns
    assert "eligibility_class" in df.columns
    assert set(df["eligibility_class"].unique()).issubset({
        "Strong Candidate", "Conditional Candidate", "Further Review Required"
    })


def test_bayesian_model_training_and_metrics():
    metrics = bayesian_model.get_metrics()
    assert metrics["dataset_size"] >= 5000
    assert metrics["accuracy"] > 0.70
    assert "confusion_matrix" in metrics
    assert len(metrics["classes"]) == 3


def test_bayesian_prediction():
    applicant_features = {
        "monthly_income": 150000.0,
        "credit_score": 820,
        "age": 35,
        "employment_duration": 6.0,
        "existing_emi": 10000.0,
        "household_expenses": 35000.0,
        "loan_amount": 1200000.0,
        "loan_tenure": 5.0,
        "interest_rate": 9.5,
        "previous_default": False,
        "employment_type": "Salaried",
        "proposed_emi": 25200.0,
        "existing_dti": 6.7,
        "projected_dti": 23.5,
        "disposable_income": 79800.0
    }
    pred = bayesian_model.predict(applicant_features)
    assert "predicted_class" in pred
    assert "class_probabilities" in pred
    probs = pred["class_probabilities"]
    assert sum(probs.values()) == pytest.approx(1.0, abs=1e-2)


def test_hybrid_engine_deterministic_override():
    # Applicant with previous default must be Further Review Required
    rule_evals = [
        {"result": "Failed", "rule_id": "RULE_DEFAULT_HISTORY"},
        {"result": "Passed", "rule_id": "RULE_CREDIT_SCORE"}
    ]
    bayesian_result = {
        "predicted_class": "Strong Candidate",
        "class_probabilities": {"Strong Candidate": 0.8, "Conditional Candidate": 0.1, "Further Review Required": 0.1},
        "confidence_score": 80.0
    }
    financial_metrics = {"projected_dti": 25.0, "disposable_income": 50000.0}
    applicant_data = {"previous_default": True, "credit_score": 750}

    decision = hybrid_decision_engine.decide(
        rule_assessment="Further Review Required",
        rule_evaluations=rule_evals,
        bayesian_result=bayesian_result,
        financial_metrics=financial_metrics,
        applicant_data=applicant_data
    )

    assert decision["hybrid_classification"] == "Further Review Required"
    assert "Deterministic Override" in decision["interaction_mode"]
