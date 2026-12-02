"""
Explainable AI (XAI) Module for SmartLoan AI.
Generates comprehensive, multi-dimensional, human-understandable audit trails
and personalized recommendations for loan decisions.
"""
from typing import Dict, Any, List


class ExplainableAI:
    """
    Transforms quantitative rule outcomes and statistical Bayesian probabilities
    into structured, transparent explanations and actionable financial advice.
    """

    def generate_explanation(
        self,
        applicant_data: Dict[str, Any],
        financial_metrics: Dict[str, Any],
        rule_evaluations: List[Dict[str, Any]],
        inference_result: Dict[str, Any],
        bayesian_result: Dict[str, Any],
        hybrid_result: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Builds a full Explainable AI audit package.
        """
        # Categorize rules
        passed_rules = [r for r in rule_evaluations if r["result"] == "Passed"]
        failed_rules = [r for r in rule_evaluations if r["result"] == "Failed"]
        review_rules = [r for r in rule_evaluations if r["result"] == "Review"]

        # Risk and Positive Drivers
        risk_factors: List[str] = []
        positive_indicators: List[str] = []
        recommendations: List[str] = []

        # Analyze Credit Score
        cs = int(applicant_data.get("credit_score", 300))
        if cs >= 750:
            positive_indicators.append(f"Excellent Credit Score of {cs}: Reflects seasoned repayment discipline and prime bureau rating.")
        elif cs >= 650:
            risk_factors.append(f"Borderline Credit Score of {cs}: Puts application in fair/near-prime tier, increasing underwriting scrutiny.")
            recommendations.append("Build credit score above 750 by eliminating credit card revolving balances and ensuring zero late payments over 6-12 months.")
        else:
            risk_factors.append(f"Subprime Credit Score of {cs}: Indicates past repayment delinquencies or high credit utilization.")
            recommendations.append("Prioritize debt settlement, dispute any bureau discrepancies, and rebuild credit profile before re-applying.")

        # Analyze DTI & Debt
        projected_dti = financial_metrics.get("projected_dti", 0.0)
        existing_dti = financial_metrics.get("existing_dti", 0.0)
        proposed_emi = financial_metrics.get("proposed_emi", 0.0)
        monthly_income = float(applicant_data.get("monthly_income", 1.0))

        if projected_dti <= 35.0:
            positive_indicators.append(f"Conservative Debt-to-Income ({projected_dti:.1f}%): Healthy debt service capacity leaving substantial income free.")
        elif projected_dti <= 50.0:
            risk_factors.append(f"Moderate-to-High Projected DTI ({projected_dti:.1f}%): Fixed obligations consume nearly half of gross earnings.")
            recommendations.append("Consider opting for a longer loan tenure to reduce monthly EMI and lower your projected DTI below 40%.")
        else:
            risk_factors.append(f"Severe Debt Burden ({projected_dti:.1f}%): Total debt commitments exceed standard regulatory lending thresholds.")
            recommendations.append("Pay off existing personal loans or credit card EMIs before taking on new debt commitments.")

        # Analyze Default History
        if applicant_data.get("previous_default", False):
            risk_factors.append("Active/Past Loan Default on Record: Significant red flag under banking risk compliance.")
            recommendations.append("Obtain an official No-Dues Certificate (NOC) and update your bureau records if the historical default has been settled.")
        else:
            positive_indicators.append("Pristine Default Record: Zero prior loan defaults or loan write-offs.")

        # Analyze Cash Flow
        disp_income = financial_metrics.get("disposable_income", 0.0)
        disp_ratio = financial_metrics.get("disposable_income_ratio", 0.0)
        if disp_income > 15000 and disp_ratio >= 25.0:
            positive_indicators.append(f"Strong Disposable Surplus (₹{disp_income:,.0f} / {disp_ratio:.1f}%): Sufficient buffer to absorb living costs and emergencies.")
        elif disp_income > 0:
            risk_factors.append(f"Thin Monthly Liquidity Buffer (₹{disp_income:,.0f}): Modest remaining surplus post-EMI.")
            recommendations.append("Reduce non-essential monthly household expenses to strengthen liquidity reserves.")
        else:
            risk_factors.append(f"Deficit Monthly Cash Flow (-₹{abs(disp_income):,.0f}): Monthly obligations exceed gross monthly income.")
            recommendations.append("Requested loan amount is unaffordable given current income and cost of living. Downsize loan request.")

        # Analyze Employment
        emp_duration = float(applicant_data.get("employment_duration", 0.0))
        emp_type = applicant_data.get("employment_type", "Salaried")
        if emp_duration >= 2.0:
            positive_indicators.append(f"Consistent {emp_type} Employment ({emp_duration:.1f} years): Demonstrates vocational stability and steady income stream.")
        else:
            risk_factors.append(f"Short Job Tenure ({emp_duration:.1f} years): Below standard 2-year seasoned employment threshold.")
            recommendations.append("Consider adding a co-applicant or guarantor with 3+ years of stable salaried employment.")

        # Bayesian Contribution Analysis
        bayes_class = bayesian_result["predicted_class"]
        bayes_probs = bayesian_result["class_probabilities"]
        bayes_conf = bayesian_result["confidence_score"]

        bayesian_summary = (
            f"Gaussian Naive Bayes classified the profile as '{bayes_class}' with {bayes_conf:.1f}% confidence. "
            f"Class probability distribution: Strong Candidate ({bayes_probs.get('Strong Candidate', 0.0):.1%}), "
            f"Conditional Candidate ({bayes_probs.get('Conditional Candidate', 0.0):.1%}), "
            f"Further Review Required ({bayes_probs.get('Further Review Required', 0.0):.1%}). "
            "The Bayesian model evaluated multivariate density distributions across historical applicant records "
            "to substantiate the expert system's deterministic assessment."
        )

        # Final Narrative Construction
        hybrid_class = hybrid_result["hybrid_classification"]
        hybrid_conf = hybrid_result["confidence_score"]
        interaction_mode = hybrid_result["interaction_mode"]
        decision_rationale = hybrid_result["decision_rationale"]

        if hybrid_class == "Strong Candidate":
            narrative = (
                f"Your application has been assessed as a Strong Candidate with a confidence index of {hybrid_conf:.1f}%. "
                f"Your credit score of {cs} and projected DTI of {projected_dti:.1f}% demonstrate exceptional creditworthiness "
                f"and robust repayment capacity. Both our expert rule system and the Bayesian predictive model confirmed low default probability."
            )
        elif hybrid_class == "Conditional Candidate":
            narrative = (
                f"Your application has been classified as a Conditional Candidate (Confidence: {hybrid_conf:.1f}%). "
                f"While primary criteria such as employment and income are satisfactory, mitigating factors—specifically "
                f"a projected DTI of {projected_dti:.1f}% or near-prime credit rating—warrant targeted review. "
                "Fulfilling the suggested recommendations will significantly elevate approval prospects."
            )
        else:
            narrative = (
                f"Your application has been flagged as requiring Further Review Required (Confidence: {hybrid_conf:.1f}%). "
                f"Key prudential safeguards were triggered, including elevated debt leverage or past credit performance. "
                "A formal manual appraisal by an underwriting credit committee is recommended alongside the remediation steps outlined below."
            )

        disclaimer = (
            "NOTICE: SmartLoan AI employs a hybrid expert system combined with Gaussian Naive Bayes trained on synthetic "
            "financial datasets for academic and analytical demonstration. These probabilities and classifications are model "
            "estimates and do not constitute an official credit guarantee or binding banking contract."
        )

        return {
            "final_classification": hybrid_class,
            "confidence_score": hybrid_conf,
            "interaction_mode": interaction_mode,
            "decision_rationale": decision_rationale,
            "summary_narrative": narrative,
            "bayesian_contribution": bayesian_summary,
            "risk_factors": risk_factors,
            "positive_indicators": positive_indicators,
            "actionable_recommendations": recommendations,
            "rules_summary": {
                "passed_count": len(passed_rules),
                "review_count": len(review_rules),
                "failed_count": len(failed_rules),
                "passed_rules": passed_rules,
                "review_rules": review_rules,
                "failed_rules": failed_rules
            },
            "disclaimer": disclaimer
        }


explainable_ai = ExplainableAI()
