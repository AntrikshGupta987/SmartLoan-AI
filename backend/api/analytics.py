"""
Analytics and Dashboard API endpoints for SmartLoan AI.
Queries stored application records in SQLite and aggregates actual statistical metrics.
"""
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from backend.database import get_db
from backend.models import Applicant, LoanApplication, AssessmentResult
from backend.schemas import AnalyticsSummaryResponse

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard Analytics"])


@router.get("/analytics", response_model=AnalyticsSummaryResponse)
def get_dashboard_analytics(
    classification: Optional[str] = None,
    employment_type: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Computes live statistical aggregates directly from stored SQLite application records.
    """
    query = db.query(LoanApplication).join(Applicant).join(AssessmentResult)

    if classification and classification != "All":
        query = query.filter(AssessmentResult.hybrid_classification == classification)
    if employment_type and employment_type != "All":
        query = query.filter(Applicant.employment_type == employment_type)

    all_apps = query.all()
    total_apps = len(all_apps)

    if total_apps == 0:
        return AnalyticsSummaryResponse(
            total_applications=0,
            strong_candidates=0,
            conditional_candidates=0,
            review_required=0,
            average_credit_score=0.0,
            average_loan_amount=0.0,
            average_projected_dti=0.0,
            classification_distribution=[
                {"name": "Strong Candidate", "value": 0, "color": "#10B981"},
                {"name": "Conditional Candidate", "value": 0, "color": "#F59E0B"},
                {"name": "Further Review Required", "value": 0, "color": "#EF4444"}
            ],
            credit_score_distribution=[],
            income_vs_loan_scatter=[],
            employment_type_distribution=[],
            risk_factor_distribution=[]
        )

    # Candidate classification counts
    strong_count = sum(1 for a in all_apps if a.assessment and a.assessment.hybrid_classification == "Strong Candidate")
    conditional_count = sum(1 for a in all_apps if a.assessment and a.assessment.hybrid_classification == "Conditional Candidate")
    review_count = sum(1 for a in all_apps if a.assessment and a.assessment.hybrid_classification == "Further Review Required")

    # Averages
    avg_credit = round(sum(a.credit_score for a in all_apps) / total_apps, 1)
    avg_loan = round(sum(a.loan_amount for a in all_apps) / total_apps, 2)
    avg_dti = round(sum(a.projected_dti for a in all_apps) / total_apps, 1)

    # 1. Classification Distribution
    class_dist = [
        {"name": "Strong Candidate", "value": strong_count, "color": "#10B981"},
        {"name": "Conditional Candidate", "value": conditional_count, "color": "#F59E0B"},
        {"name": "Further Review Required", "value": review_count, "color": "#EF4444"}
    ]

    # 2. Credit Score Distribution Buckets
    buckets = {
        "Subprime (<600)": 0,
        "Near-Prime (600-679)": 0,
        "Good (680-749)": 0,
        "Prime (750-799)": 0,
        "Excellent (800+)": 0
    }
    for a in all_apps:
        cs = a.credit_score
        if cs < 600:
            buckets["Subprime (<600)"] += 1
        elif cs < 680:
            buckets["Near-Prime (600-679)"] += 1
        elif cs < 750:
            buckets["Good (680-749)"] += 1
        elif cs < 800:
            buckets["Prime (750-799)"] += 1
        else:
            buckets["Excellent (800+)"] += 1

    cs_dist = [{"range": k, "count": v} for k, v in buckets.items()]

    # 3. Monthly Income vs Loan Amount Scatter Plot Data (sampled up to 100 for clean render)
    scatter_data = []
    for a in all_apps[:100]:
        scatter_data.append({
            "income": round(a.monthly_income, 0),
            "loanAmount": round(a.loan_amount, 0),
            "applicant": a.applicant.full_name,
            "classification": a.assessment.hybrid_classification if a.assessment else "Unknown",
            "creditScore": a.credit_score
        })

    # 4. Employment Type Distribution
    emp_counts = {"Salaried": 0, "Self-employed": 0}
    for a in all_apps:
        emp_t = a.applicant.employment_type if a.applicant else "Salaried"
        emp_counts[emp_t] = emp_counts.get(emp_t, 0) + 1

    emp_dist = [{"type": k, "count": v} for k, v in emp_counts.items()]

    # 5. Risk Factor Frequency Distribution
    risk_dict: Dict[str, int] = {}
    for a in all_apps:
        if a.assessment and a.assessment.risk_factors:
            for rf in a.assessment.risk_factors:
                # Extract short label before colon
                label = rf.split(":")[0] if ":" in rf else rf[:30]
                risk_dict[label] = risk_dict.get(label, 0) + 1

    sorted_risks = sorted(risk_dict.items(), key=lambda x: x[1], reverse=True)[:6]
    risk_dist = [{"factor": k, "frequency": v} for k, v in sorted_risks]

    return AnalyticsSummaryResponse(
        total_applications=total_apps,
        strong_candidates=strong_count,
        conditional_candidates=conditional_count,
        review_required=review_count,
        average_credit_score=avg_credit,
        average_loan_amount=avg_loan,
        average_projected_dti=avg_dti,
        classification_distribution=class_dist,
        credit_score_distribution=cs_dist,
        income_vs_loan_scatter=scatter_data,
        employment_type_distribution=emp_dist,
        risk_factor_distribution=risk_dist
    )
