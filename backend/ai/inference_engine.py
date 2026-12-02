"""
Inference Engine for SmartLoan AI.
Orchestrates expert rules, evaluates risk indicators, and derives the rule-based eligibility assessment.
"""
from typing import Dict, Any, List
from backend.ai.rule_engine import rule_engine
from backend.ai.financial_calculations import compute_all_financial_metrics


class InferenceEngine:
    """
    Receives applicant financial profile, evaluates knowledge base rules,
    computes composite risk scores, and derives a preliminary rule-based assessment.
    """

    def evaluate(self, applicant_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Evaluates the applicant and returns a comprehensive rule-based assessment payload.
        """
        monthly_income = float(applicant_data.get("monthly_income", 0.0))
        existing_emi = float(applicant_data.get("existing_emi", 0.0))
        household_expenses = float(applicant_data.get("household_expenses", 0.0))
        loan_amount = float(applicant_data.get("loan_amount", 0.0))
        tenure_years = float(applicant_data.get("loan_tenure", 1.0))
        interest_rate = float(applicant_data.get("interest_rate", 10.5))
        credit_score = int(applicant_data.get("credit_score", 300))
        previous_default = bool(applicant_data.get("previous_default", False))
        employment_duration = float(applicant_data.get("employment_duration", 0.0))
        employment_type = str(applicant_data.get("employment_type", "Salaried"))

        # Compute derived financial metrics
        financials = compute_all_financial_metrics(
            monthly_income=monthly_income,
            existing_emi=existing_emi,
            household_expenses=household_expenses,
            loan_amount=loan_amount,
            tenure_years=tenure_years,
            interest_rate=interest_rate
        )

        # Run expert rules
        rule_evaluations: List[Dict[str, Any]] = [
            rule_engine.evaluate_credit_score(credit_score),
            rule_engine.evaluate_debt_burden(financials["projected_dti"]),
            rule_engine.evaluate_default_history(previous_default),
            rule_engine.evaluate_income_sufficiency(monthly_income),
            rule_engine.evaluate_employment(employment_duration, employment_type),
            rule_engine.evaluate_disposable_income(financials["disposable_income"], financials["disposable_income_ratio"]),
            rule_engine.evaluate_existing_dti(financials["existing_dti"]),
        ]

        # Analyze rule outcomes
        passed_rules = [r for r in rule_evaluations if r["result"] == "Passed"]
        review_rules = [r for r in rule_evaluations if r["result"] == "Review"]
        failed_rules = [r for r in rule_evaluations if r["result"] == "Failed"]

        num_passed = len(passed_rules)
        num_review = len(review_rules)
        num_failed = len(failed_rules)

        # Critical rule checks
        critical_failed = any(
            r["result"] == "Failed" and r["rule_id"] in ["RULE_DEFAULT_HISTORY", "RULE_CREDIT_SCORE", "RULE_DEBT_BURDEN"]
            for r in rule_evaluations
        )
        
        # Calculate numeric Risk Index (0 to 100, where 0 is safest, 100 is highest risk)
        # Weighting factors:
        risk_score = 0.0
        
        # Credit component
        if credit_score < 600:
            risk_score += 35.0
        elif credit_score < 650:
            risk_score += 25.0
        elif credit_score < 750:
            risk_score += 15.0
        else:
            risk_score += 2.0

        # Debt component
        if financials["projected_dti"] > 60:
            risk_score += 35.0
        elif financials["projected_dti"] > 50:
            risk_score += 25.0
        elif financials["projected_dti"] > 40:
            risk_score += 15.0
        else:
            risk_score += 3.0

        # Default history
        if previous_default:
            risk_score += 30.0

        # Disposable cashflow
        if financials["disposable_income"] <= 0:
            risk_score += 20.0
        elif financials["disposable_income_ratio"] < 20:
            risk_score += 10.0

        # Employment
        if employment_duration < 1.0:
            risk_score += 10.0
        elif employment_duration < 2.0:
            risk_score += 5.0

        risk_score = min(100.0, round(risk_score, 1))

        # Risk Classification Level
        if risk_score <= 25.0:
            risk_level = "Low"
        elif risk_score <= 55.0:
            risk_level = "Moderate"
        else:
            risk_level = "High"

        # Determine Rule-Based Assessment Class
        if previous_default or critical_failed or num_failed >= 2 or financials["disposable_income"] <= 0 or financials["projected_dti"] > 55:
            rule_assessment = "Further Review Required"
            assessment_confidence = 88.0 if previous_default else 78.0
        elif num_failed == 0 and num_review <= 1 and credit_score >= 750 and financials["projected_dti"] <= 40:
            rule_assessment = "Strong Candidate"
            assessment_confidence = 92.0
        else:
            rule_assessment = "Conditional Candidate"
            assessment_confidence = 72.0

        return {
            "financial_metrics": financials,
            "rule_evaluations": rule_evaluations,
            "passed_rules": passed_rules,
            "review_rules": review_rules,
            "failed_rules": failed_rules,
            "num_passed": num_passed,
            "num_review": num_review,
            "num_failed": num_failed,
            "risk_score": risk_score,
            "risk_level": risk_level,
            "rule_assessment": rule_assessment,
            "assessment_confidence": assessment_confidence
        }


inference_engine = InferenceEngine()
