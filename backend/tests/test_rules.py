"""
Unit tests for Financial Calculations and Rule-Based Expert System.
"""
import pytest
from backend.ai.financial_calculations import (
    calculate_monthly_emi,
    calculate_existing_dti,
    calculate_projected_dti,
    calculate_disposable_income
)
from backend.ai.rule_engine import rule_engine
from backend.ai.inference_engine import inference_engine


def test_emi_calculation():
    # Principal: 10,00,000, Interest: 10.5%, Tenure: 5 years (60 months)
    # Expected EMI formula test
    emi = calculate_monthly_emi(1000000.0, 10.5, 5.0)
    assert emi > 21000.0 and emi < 22000.0

    # Zero interest case
    zero_emi = calculate_monthly_emi(120000.0, 0.0, 1.0)
    assert zero_emi == 10000.0

    # Edge cases
    assert calculate_monthly_emi(0, 10, 5) == 0.0
    assert calculate_monthly_emi(100000, 10, 0) == 0.0


def test_dti_calculations():
    # Existing DTI: 20,000 EMI on 100,000 income = 20%
    assert calculate_existing_dti(20000.0, 100000.0) == 20.0
    # Zero income safe handling
    assert calculate_existing_dti(10000.0, 0.0) == 100.0
    # Projected DTI: (20,000 + 15,000) / 100,000 = 35%
    assert calculate_projected_dti(20000.0, 15000.0, 100000.0) == 35.0


def test_disposable_income():
    # Income: 100,000, Existing EMI: 15,000, Expenses: 30,000, Proposed EMI: 20,000 -> 35,000
    disp = calculate_disposable_income(100000.0, 15000.0, 30000.0, 20000.0)
    assert disp == 35000.0


def test_rule_evaluations():
    # Credit score pass vs fail
    res_pass = rule_engine.evaluate_credit_score(780)
    assert res_pass["result"] == "Passed"

    res_review = rule_engine.evaluate_credit_score(680)
    assert res_review["result"] == "Review"

    res_fail = rule_engine.evaluate_credit_score(540)
    assert res_fail["result"] == "Failed"

    # Default history
    assert rule_engine.evaluate_default_history(False)["result"] == "Passed"
    assert rule_engine.evaluate_default_history(True)["result"] == "Failed"


def test_inference_engine_strong_applicant():
    applicant = {
        "monthly_income": 120000.0,
        "existing_emi": 10000.0,
        "household_expenses": 30000.0,
        "loan_amount": 1000000.0,
        "loan_tenure": 5.0,
        "interest_rate": 9.5,
        "credit_score": 800,
        "previous_default": False,
        "employment_duration": 4.0,
        "employment_type": "Salaried"
    }
    result = inference_engine.evaluate(applicant)
    assert result["rule_assessment"] == "Strong Candidate"
    assert result["risk_level"] == "Low"
    assert result["num_passed"] >= 5
