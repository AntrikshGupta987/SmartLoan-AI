"""
Hybrid AI Decision Engine for SmartLoan AI.
Combines deterministic Rule-Based Expert System logic with statistical
Gaussian Naive Bayes probability distributions to yield calibrated, explainable loan decisions.
"""
from typing import Dict, Any, List


class HybridDecisionEngine:
    """
    Synthesizes rule evaluations and Bayesian posterior probabilities.
    Resolves borderline cases via Bayesian inference while enforcing hard regulatory rules.
    """

    def decide(
        self,
        rule_assessment: str,
        rule_evaluations: List[Dict[str, Any]],
        bayesian_result: Dict[str, Any],
        financial_metrics: Dict[str, Any],
        applicant_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Executes hybrid decision arbitration between deterministic rules and Bayesian reasoning.
        """
        bayes_class = bayesian_result["predicted_class"]
        bayes_probs = bayesian_result["class_probabilities"]
        p_strong = bayes_probs.get("Strong Candidate", 0.0)
        p_conditional = bayes_probs.get("Conditional Candidate", 0.0)
        p_review = bayes_probs.get("Further Review Required", 0.0)

        previous_default = bool(applicant_data.get("previous_default", False))
        projected_dti = financial_metrics.get("projected_dti", 0.0)
        disposable_income = financial_metrics.get("disposable_income", 0.0)
        credit_score = int(applicant_data.get("credit_score", 300))

        failed_rules = [r for r in rule_evaluations if r["result"] == "Failed"]
        review_rules = [r for r in rule_evaluations if r["result"] == "Review"]

        # CASE 1: Hard Risk / Unforgivable Disqualification (Deterministic Precedence)
        if previous_default or projected_dti > 60.0 or disposable_income < 0 or credit_score < 550:
            hybrid_class = "Further Review Required"
            confidence = round(max(85.0, p_review * 100.0), 1)
            interaction_mode = "Deterministic Override (Hard Rule Fail)"
            rationale = (
                "Hard risk constraints triggered (past default, unsustainable debt burden > 60%, or negative monthly cash flow). "
                "In banking risk compliance, deterministic prudential rules take strict precedence over statistical estimations."
            )

        # CASE 2: Prime Profile Consensus
        elif rule_assessment == "Strong Candidate" and bayes_class == "Strong Candidate":
            hybrid_class = "Strong Candidate"
            confidence = round(min(98.0, max(88.0, p_strong * 100.0)), 1)
            interaction_mode = "Full Consensus (Rules & Bayesian Agreement)"
            rationale = (
                "Both the Rule-Based Expert System and the Gaussian Naive Bayes model converged on Strong Candidate. "
                "Applicant displays prime credit rating, low debt burden, and high statistical probability of repayment."
            )

        # CASE 3: Rule Strong, Bayesian Cautious (Minor Discrepancy)
        elif rule_assessment == "Strong Candidate" and bayes_class != "Strong Candidate":
            # Bayesian detects statistical caution
            if p_strong >= 0.40 and len(failed_rules) == 0:
                hybrid_class = "Strong Candidate"
                confidence = round(p_strong * 100.0, 1)
                interaction_mode = "Rule Precedence with Bayesian Advisory"
                rationale = (
                    "Applicant satisfies all prime expert criteria. However, Gaussian Naive Bayes detected slight statistical "
                    "variance against historical patterns. Classified as Strong Candidate with standard underwriting oversight."
                )
            else:
                hybrid_class = "Conditional Candidate"
                confidence = round((p_conditional + p_strong) * 50.0, 1)
                interaction_mode = "Bayesian Moderation"
                rationale = (
                    "While expert rules passed initial screening, Bayesian analysis identified atypical multivariate variance, "
                    "re-classifying application to Conditional Candidate for supplemental documentation."
                )

        # CASE 4: Rule Borderline / Conditional (Bayesian Acts as Decisive Arbiter)
        elif rule_assessment == "Conditional Candidate":
            if p_strong >= 0.65 and len(failed_rules) == 0:
                hybrid_class = "Strong Candidate"
                confidence = round(p_strong * 100.0, 1)
                interaction_mode = "Bayesian Uplift"
                rationale = (
                    "Applicant occupied a borderline rule tier, but Gaussian Naive Bayes statistical evaluation "
                    f"identified a strong multivariate correlation with dependable borrowers (P={p_strong:.1%}), "
                    "justifying an eligibility uplift."
                )
            elif p_review >= 0.50 or len(failed_rules) >= 2:
                hybrid_class = "Further Review Required"
                confidence = round(p_review * 100.0, 1)
                interaction_mode = "Bayesian Risk Escalation"
                rationale = (
                    "Applicant exhibited borderline rule indicators. Gaussian Naive Bayes posterior probability "
                    f"confirmed heightened risk likelihood (P={p_review:.1%}), necessitating manual credit officer appraisal."
                )
            else:
                hybrid_class = "Conditional Candidate"
                confidence = round(p_conditional * 100.0, 1)
                interaction_mode = "Balanced Hybrid Uncertainty"
                rationale = (
                    "Both rule evaluation and Bayesian reasoning indicate moderate solvency friction. "
                    "Application classified as Conditional Candidate pending collateral or guarantor review."
                )

        # CASE 5: Rule Review Required, Bayesian Positive (Conflict Resolution)
        else:
            if p_strong >= 0.75 and not previous_default and projected_dti <= 45.0:
                hybrid_class = "Conditional Candidate"
                confidence = round(p_strong * 80.0, 1)
                interaction_mode = "Bayesian Mitigating Intervention"
                rationale = (
                    "Expert system flagged potential concerns, but high Bayesian repayment affinity (P={p_strong:.1%}) "
                    "mitigates complete rejection to Conditional Candidate review."
                )
            else:
                hybrid_class = "Further Review Required"
                confidence = round(max(75.0, p_review * 100.0), 1)
                interaction_mode = "Defensive Consensus"
                rationale = (
                    "Expert rules identified material risk indicators corroborated by statistical assessment. "
                    "Requires in-depth underwriter due diligence."
                )

        return {
            "hybrid_classification": hybrid_class,
            "confidence_score": confidence,
            "interaction_mode": interaction_mode,
            "decision_rationale": rationale,
            "rule_assessment": rule_assessment,
            "bayesian_predicted_class": bayes_class,
            "bayesian_probabilities": bayes_probs
        }


hybrid_decision_engine = HybridDecisionEngine()
