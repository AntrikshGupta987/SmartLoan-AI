"""
Knowledge Base for SmartLoan AI Rule-Based Expert System.
Encapsulates configurable financial rules, priorities, and risk definitions.
"""
from typing import Dict, Any, List
from backend.config import settings


class KnowledgeBase:
    """
    Central repository of domain expert rules and thresholds.
    Configurable dynamically through backend settings.
    """

    def __init__(self):
        self.refresh_rules()

    def refresh_rules(self):
        self.rules: Dict[str, Dict[str, Any]] = {
            "RULE_CREDIT_SCORE": {
                "id": "RULE_CREDIT_SCORE",
                "name": "Credit Score Evaluation",
                "category": "Credit Profile",
                "description": f"Credit score should be >= {settings.CREDIT_SCORE_THRESHOLD} for prime eligibility, and >= {settings.CREDIT_SCORE_BORDERLINE} for conditional review.",
                "priority": "Critical",
                "threshold_pass": settings.CREDIT_SCORE_THRESHOLD,
                "threshold_borderline": settings.CREDIT_SCORE_BORDERLINE,
                "risk_category": "Credit Risk",
            },
            "RULE_EMPLOYMENT_STABILITY": {
                "id": "RULE_EMPLOYMENT_STABILITY",
                "name": "Employment Tenure Stability",
                "category": "Employment Stability",
                "description": f"Continuous employment duration should be at least {settings.MIN_EMPLOYMENT_DURATION} years.",
                "priority": "Medium",
                "threshold_pass": settings.MIN_EMPLOYMENT_DURATION,
                "threshold_borderline": 1.0,
                "risk_category": "Employment Risk",
            },
            "RULE_DEBT_BURDEN": {
                "id": "RULE_DEBT_BURDEN",
                "name": "Projected Debt-to-Income (DTI) Burden",
                "category": "Debt Burden",
                "description": f"Total projected debt service ratio must not exceed {settings.MAX_DEBT_TO_INCOME_RATIO}% (hard cap {settings.MAX_PROJECTED_DTI_RATIO}%).",
                "priority": "Critical",
                "threshold_pass": settings.MAX_DEBT_TO_INCOME_RATIO,
                "threshold_borderline": settings.MAX_PROJECTED_DTI_RATIO,
                "risk_category": "Solvency Risk",
            },
            "RULE_INCOME_SUFFICIENCY": {
                "id": "RULE_INCOME_SUFFICIENCY",
                "name": "Minimum Income Sufficiency",
                "category": "Income Adequacy",
                "description": f"Applicant gross monthly income must be at least ₹{settings.MIN_MONTHLY_INCOME:,.0f}.",
                "priority": "High",
                "threshold_pass": settings.MIN_MONTHLY_INCOME,
                "threshold_borderline": settings.MIN_MONTHLY_INCOME * 0.8,
                "risk_category": "Capacity Risk",
            },
            "RULE_DEFAULT_HISTORY": {
                "id": "RULE_DEFAULT_HISTORY",
                "name": "Previous Default Clean Slate",
                "category": "Repayment History",
                "description": "Applicant must not have any past recorded loan or credit defaults.",
                "priority": "Critical",
                "threshold_pass": False,
                "risk_category": "Default Risk",
            },
            "RULE_DISPOSABLE_INCOME": {
                "id": "RULE_DISPOSABLE_INCOME",
                "name": "Post-EMI Disposable Income Cushion",
                "category": "Cash Flow Cushion",
                "description": f"Net disposable monthly surplus must be positive and at least {settings.MIN_DISPOSABLE_INCOME_RATIO}% of gross earnings.",
                "priority": "High",
                "threshold_pass": settings.MIN_DISPOSABLE_INCOME_RATIO,
                "threshold_min_amount": 5000.0,
                "risk_category": "Liquidity Risk",
            },
            "RULE_EXISTING_DTI": {
                "id": "RULE_EXISTING_DTI",
                "name": "Pre-Existing Debt Leverage",
                "category": "Leverage Profile",
                "description": "Existing debt commitments prior to this new loan should be under 30% of income.",
                "priority": "Medium",
                "threshold_pass": 30.0,
                "threshold_borderline": 40.0,
                "risk_category": "Leverage Risk",
            }
        }

    def get_all_rules(self) -> List[Dict[str, Any]]:
        return list(self.rules.values())

    def get_rule(self, rule_id: str) -> Dict[str, Any]:
        return self.rules.get(rule_id, {})


knowledge_base = KnowledgeBase()
