"""
Financial Calculation Engine for SmartLoan AI.
Implements industry-standard loan math and solvency indicators.
"""
from typing import Dict, Any


def calculate_monthly_emi(principal: float, annual_interest_rate_pct: float, tenure_years: float) -> float:
    """
    Calculate Monthly Equated Monthly Installment (EMI).
    Formula: EMI = P * r * (1+r)^n / ((1+r)^n - 1)
    where:
      P = Principal loan amount
      r = Monthly interest rate (annual_rate / 12 / 100)
      n = Total monthly installments (tenure_years * 12)
    """
    if principal <= 0 or tenure_years <= 0:
        return 0.0

    total_months = int(tenure_years * 12)
    if total_months <= 0:
        return 0.0

    if annual_interest_rate_pct <= 0:
        return round(principal / total_months, 2)

    monthly_rate = (annual_interest_rate_pct / 100.0) / 12.0
    
    try:
        factor = (1.0 + monthly_rate) ** total_months
        emi = principal * monthly_rate * factor / (factor - 1.0)
        return round(emi, 2)
    except (ZeroDivisionError, OverflowError):
        return round(principal / total_months, 2)


def calculate_existing_dti(existing_monthly_emi: float, monthly_income: float) -> float:
    """
    Existing Debt-to-Income (DTI) ratio percentage:
    (Existing Monthly EMI / Monthly Income) * 100
    """
    if monthly_income <= 0:
        return 100.0 if existing_monthly_emi > 0 else 0.0
    return round((max(0.0, existing_monthly_emi) / monthly_income) * 100.0, 2)


def calculate_projected_dti(existing_monthly_emi: float, proposed_emi: float, monthly_income: float) -> float:
    """
    Total Projected Debt-to-Income (DTI) ratio percentage:
    ((Existing Monthly EMI + Proposed EMI) / Monthly Income) * 100
    """
    if monthly_income <= 0:
        return 100.0 if (existing_monthly_emi + proposed_emi) > 0 else 0.0
    total_debt_service = max(0.0, existing_monthly_emi) + max(0.0, proposed_emi)
    return round((total_debt_service / monthly_income) * 100.0, 2)


def calculate_disposable_income(
    monthly_income: float,
    existing_emi: float,
    household_expenses: float,
    proposed_emi: float
) -> float:
    """
    Available Disposable Income:
    Monthly Income - Existing EMI - Household Expenses - Proposed EMI
    """
    total_obligations = max(0.0, existing_emi) + max(0.0, household_expenses) + max(0.0, proposed_emi)
    return round(monthly_income - total_obligations, 2)


def compute_all_financial_metrics(
    monthly_income: float,
    existing_emi: float,
    household_expenses: float,
    loan_amount: float,
    tenure_years: float,
    interest_rate: float
) -> Dict[str, float]:
    """
    Helper function to compute all derived financial indicators in one step.
    """
    proposed_emi = calculate_monthly_emi(loan_amount, interest_rate, tenure_years)
    existing_dti = calculate_existing_dti(existing_emi, monthly_income)
    projected_dti = calculate_projected_dti(existing_emi, proposed_emi, monthly_income)
    disposable_income = calculate_disposable_income(monthly_income, existing_emi, household_expenses, proposed_emi)
    
    disposable_ratio = 0.0
    if monthly_income > 0:
        disposable_ratio = round((disposable_income / monthly_income) * 100.0, 2)

    return {
        "proposed_emi": proposed_emi,
        "existing_dti": existing_dti,
        "projected_dti": projected_dti,
        "disposable_income": disposable_income,
        "disposable_income_ratio": disposable_ratio
    }
