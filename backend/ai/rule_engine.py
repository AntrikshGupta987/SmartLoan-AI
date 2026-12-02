"""
Rule Evaluation Engine for SmartLoan AI.
Executes individual rule checks against applicant profile and financial indicators.
"""
from typing import Dict, Any, List
from backend.ai.knowledge_base import knowledge_base


class RuleEngine:
    """
    Evaluates individual expert rules and classifies outcome as
    'Passed', 'Failed', or 'Review', with risk impact annotations.
    """

    def evaluate_credit_score(self, credit_score: int) -> Dict[str, Any]:
        rule = knowledge_base.get_rule("RULE_CREDIT_SCORE")
        condition = f"Score >= {rule['threshold_pass']} (Pass) / >= {rule['threshold_borderline']} (Review)"
        
        if credit_score >= rule["threshold_pass"]:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Passed",
                "risk_impact": "Reduces Risk",
                "actual_value": f"{credit_score}",
                "details": f"Credit score of {credit_score} exceeds prime benchmark of {rule['threshold_pass']}. Strong creditworthiness demonstrated."
            }
        elif credit_score >= rule["threshold_borderline"]:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Review",
                "risk_impact": "Moderate Risk",
                "actual_value": f"{credit_score}",
                "details": f"Credit score of {credit_score} falls in borderline tier ({rule['threshold_borderline']}–{rule['threshold_pass'] - 1}). Requires mitigating financial factors."
            }
        else:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Failed",
                "risk_impact": "Increases Risk",
                "actual_value": f"{credit_score}",
                "details": f"Credit score of {credit_score} is below acceptable threshold ({rule['threshold_borderline']}). Subprime credit risk detected."
            }

    def evaluate_employment(self, duration_years: float, employment_type: str) -> Dict[str, Any]:
        rule = knowledge_base.get_rule("RULE_EMPLOYMENT_STABILITY")
        condition = f"Employment tenure >= {rule['threshold_pass']} years"
        
        if duration_years >= rule["threshold_pass"]:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Passed",
                "risk_impact": "Reduces Risk",
                "actual_value": f"{duration_years:.1f} years ({employment_type})",
                "details": f"Applicant has {duration_years:.1f} years of stable tenure in {employment_type} employment, demonstrating income continuity."
            }
        elif duration_years >= rule["threshold_borderline"]:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Review",
                "risk_impact": "Moderate Risk",
                "actual_value": f"{duration_years:.1f} years ({employment_type})",
                "details": f"Employment tenure of {duration_years:.1f} years is developing but below the 2-year seasoned milestone."
            }
        else:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Failed",
                "risk_impact": "Increases Risk",
                "actual_value": f"{duration_years:.1f} years ({employment_type})",
                "details": f"Tenure of {duration_years:.1f} years indicates high job change or early career volatility."
            }

    def evaluate_debt_burden(self, projected_dti: float) -> Dict[str, Any]:
        rule = knowledge_base.get_rule("RULE_DEBT_BURDEN")
        condition = f"Projected DTI <= {rule['threshold_pass']}% (Pass) / <= {rule['threshold_borderline']}% (Review)"
        
        if projected_dti <= rule["threshold_pass"]:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Passed",
                "risk_impact": "Reduces Risk",
                "actual_value": f"{projected_dti:.1f}%",
                "details": f"Total projected DTI of {projected_dti:.1f}% is well within safe banking limits (<= {rule['threshold_pass']}%)."
            }
        elif projected_dti <= rule["threshold_borderline"]:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Review",
                "risk_impact": "Moderate Risk",
                "actual_value": f"{projected_dti:.1f}%",
                "details": f"Total projected DTI of {projected_dti:.1f}% is elevated ({rule['threshold_pass']}%–{rule['threshold_borderline']}%), putting strain on monthly cashflows."
            }
        else:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Failed",
                "risk_impact": "Increases Risk",
                "actual_value": f"{projected_dti:.1f}%",
                "details": f"Projected DTI of {projected_dti:.1f}% breaches regulatory prudential limit ({rule['threshold_borderline']}%). Severe over-leverage risk."
            }

    def evaluate_income_sufficiency(self, monthly_income: float) -> Dict[str, Any]:
        rule = knowledge_base.get_rule("RULE_INCOME_SUFFICIENCY")
        condition = f"Monthly Income >= ₹{rule['threshold_pass']:,.0f}"
        
        if monthly_income >= rule["threshold_pass"]:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Passed",
                "risk_impact": "Reduces Risk",
                "actual_value": f"₹{monthly_income:,.0f}",
                "details": f"Monthly income of ₹{monthly_income:,.0f} meets minimum capacity requirement of ₹{rule['threshold_pass']:,.0f}."
            }
        elif monthly_income >= rule["threshold_borderline"]:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Review",
                "risk_impact": "Moderate Risk",
                "actual_value": f"₹{monthly_income:,.0f}",
                "details": f"Monthly income of ₹{monthly_income:,.0f} is borderline below standard policy minimum."
            }
        else:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Failed",
                "risk_impact": "Increases Risk",
                "actual_value": f"₹{monthly_income:,.0f}",
                "details": f"Monthly income of ₹{monthly_income:,.0f} is inadequate for debt servicing threshold (₹{rule['threshold_pass']:,.0f})."
            }

    def evaluate_default_history(self, previous_default: bool) -> Dict[str, Any]:
        rule = knowledge_base.get_rule("RULE_DEFAULT_HISTORY")
        condition = "No recorded previous defaults"
        
        if not previous_default:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Passed",
                "risk_impact": "Reduces Risk",
                "actual_value": "No Defaults",
                "details": "Applicant demonstrates a clean credit repayment history with zero prior defaults."
            }
        else:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Failed",
                "risk_impact": "Increases Risk",
                "actual_value": "Default Recorded",
                "details": "Applicant has an active or past loan/credit default on file. Serious adverse credit event."
            }

    def evaluate_disposable_income(self, disposable_income: float, disposable_ratio: float) -> Dict[str, Any]:
        rule = knowledge_base.get_rule("RULE_DISPOSABLE_INCOME")
        condition = f"Surplus >= ₹{rule['threshold_min_amount']:,.0f} and >= {rule['threshold_pass']}% of gross"
        
        if disposable_income >= rule["threshold_min_amount"] and disposable_ratio >= rule["threshold_pass"]:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Passed",
                "risk_impact": "Reduces Risk",
                "actual_value": f"₹{disposable_income:,.0f} ({disposable_ratio:.1f}%)",
                "details": f"Healthy monthly surplus of ₹{disposable_income:,.0f} ({disposable_ratio:.1f}% of income) provides resilient safety cushion."
            }
        elif disposable_income > 0:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Review",
                "risk_impact": "Moderate Risk",
                "actual_value": f"₹{disposable_income:,.0f} ({disposable_ratio:.1f}%)",
                "details": f"Disposable surplus of ₹{disposable_income:,.0f} ({disposable_ratio:.1f}%) is tight. Any unforeseen expense risks delinquency."
            }
        else:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Failed",
                "risk_impact": "Increases Risk",
                "actual_value": f"₹{disposable_income:,.0f} ({disposable_ratio:.1f}%)",
                "details": f"Negative cash flow of ₹{disposable_income:,.0f}. Monthly expenses and total debt exceed monthly revenue."
            }

    def evaluate_existing_dti(self, existing_dti: float) -> Dict[str, Any]:
        rule = knowledge_base.get_rule("RULE_EXISTING_DTI")
        condition = f"Existing DTI <= {rule['threshold_pass']}% (Pass) / <= {rule['threshold_borderline']}% (Review)"
        
        if existing_dti <= rule["threshold_pass"]:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Passed",
                "risk_impact": "Reduces Risk",
                "actual_value": f"{existing_dti:.1f}%",
                "details": f"Existing debt commitments absorb {existing_dti:.1f}% of income, leaving headroom for new financing."
            }
        elif existing_dti <= rule["threshold_borderline"]:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Review",
                "risk_impact": "Moderate Risk",
                "actual_value": f"{existing_dti:.1f}%",
                "details": f"Existing obligations absorb {existing_dti:.1f}% of income. Leverage is moderately high before adding new EMI."
            }
        else:
            return {
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "category": rule["category"],
                "condition": condition,
                "result": "Failed",
                "risk_impact": "Increases Risk",
                "actual_value": f"{existing_dti:.1f}%",
                "details": f"Existing commitments of {existing_dti:.1f}% already overburden the borrower."
            }


rule_engine = RuleEngine()
