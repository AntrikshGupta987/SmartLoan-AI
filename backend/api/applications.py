"""
Applications API endpoints for SmartLoan AI.
Handles application submission, AI assessment pipeline execution,
application retrieval, deletion, and on-demand predictions.
"""
import uuid
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

from backend.database import get_db
from backend.models import Applicant, LoanApplication, AssessmentResult, RuleEvaluation
from backend.schemas import (
    ApplicationCreate,
    ApplicationDetailResponse,
    ApplicationListItem,
    AssessmentResponse,
    PredictRequest
)
from backend.ai.inference_engine import inference_engine
from backend.ai.bayesian_model import bayesian_model
from backend.ai.hybrid_engine import hybrid_decision_engine
from backend.ai.explainable_ai import explainable_ai

router = APIRouter(prefix="/api", tags=["Applications"])


def run_ai_pipeline(app_data: dict) -> dict:
    """
    Executes the multi-stage AI reasoning workflow:
    Input -> Inference Engine (Rules) -> GaussianNB (Bayes) -> Hybrid Engine -> Explainable AI
    """
    # 1. Inference Engine Rule Assessment
    inference_result = inference_engine.evaluate(app_data)
    financial_metrics = inference_result["financial_metrics"]
    rule_evaluations = inference_result["rule_evaluations"]

    # 2. Gaussian Naive Bayes Prediction
    bayes_input = {**app_data, **financial_metrics}
    bayesian_result = bayesian_model.predict(bayes_input)

    # 3. Hybrid AI Decision Engine
    hybrid_result = hybrid_decision_engine.decide(
        rule_assessment=inference_result["rule_assessment"],
        rule_evaluations=rule_evaluations,
        bayesian_result=bayesian_result,
        financial_metrics=financial_metrics,
        applicant_data=app_data
    )

    # 4. Explainable AI Package
    xai_report = explainable_ai.generate_explanation(
        applicant_data=app_data,
        financial_metrics=financial_metrics,
        rule_evaluations=rule_evaluations,
        inference_result=inference_result,
        bayesian_result=bayesian_result,
        hybrid_result=hybrid_result
    )

    return {
        "financial_metrics": financial_metrics,
        "inference_result": inference_result,
        "bayesian_result": bayesian_result,
        "hybrid_result": hybrid_result,
        "xai_report": xai_report
    }


@router.post("/applications", response_model=ApplicationDetailResponse, status_code=status.HTTP_201_CREATED)
def submit_application(payload: ApplicationCreate, db: Session = Depends(get_db)):
    """
    Submit a new loan application, execute the end-to-end AI assessment pipeline,
    and persist applicant, loan, assessment, and rule records in SQLite.
    """
    app_data = payload.model_dump()
    if app_data.get("monthly_employment_income") is None:
        app_data["monthly_employment_income"] = app_data["monthly_income"]

    # Run AI pipeline
    pipeline = run_ai_pipeline(app_data)
    fin = pipeline["financial_metrics"]
    inf = pipeline["inference_result"]
    bay = pipeline["bayesian_result"]
    hyb = pipeline["hybrid_result"]
    xai = pipeline["xai_report"]

    # Generate IDs
    timestamp_suffix = datetime.utcnow().strftime("%y%m%d%H%M%S")
    applicant_id = f"APP-{timestamp_suffix}-{uuid.uuid4().hex[:4].upper()}"
    application_id = f"LN-{timestamp_suffix}-{uuid.uuid4().hex[:4].upper()}"

    # 1. Save Applicant
    applicant_rec = Applicant(
        applicant_id=applicant_id,
        full_name=payload.full_name,
        age=payload.age,
        city=payload.city,
        employment_type=payload.employment_type,
        employment_duration=payload.employment_duration,
        monthly_employment_income=payload.monthly_employment_income or payload.monthly_income
    )
    db.add(applicant_rec)
    db.flush()

    # 2. Save Loan Application
    loan_rec = LoanApplication(
        application_id=application_id,
        applicant_db_id=applicant_rec.id,
        monthly_income=payload.monthly_income,
        existing_emi=payload.existing_emi,
        household_expenses=payload.household_expenses,
        credit_score=payload.credit_score,
        previous_default=payload.previous_default,
        loan_amount=payload.loan_amount,
        loan_tenure=payload.loan_tenure,
        interest_rate=payload.interest_rate,
        proposed_emi=fin["proposed_emi"],
        existing_dti=fin["existing_dti"],
        projected_dti=fin["projected_dti"],
        disposable_income=fin["disposable_income"],
        disposable_income_ratio=fin["disposable_income_ratio"]
    )
    db.add(loan_rec)
    db.flush()

    # 3. Save Assessment Result
    assessment_rec = AssessmentResult(
        application_db_id=loan_rec.id,
        rule_assessment=inf["rule_assessment"],
        risk_score=inf["risk_score"],
        risk_level=inf["risk_level"],
        bayesian_predicted_class=bay["predicted_class"],
        bayesian_confidence=bay["confidence_score"],
        bayesian_probabilities=bay["class_probabilities"],
        hybrid_classification=hyb["hybrid_classification"],
        confidence_score=hyb["confidence_score"],
        interaction_mode=hyb["interaction_mode"],
        decision_rationale=hyb["decision_rationale"],
        summary_narrative=xai["summary_narrative"],
        bayesian_contribution=xai["bayesian_contribution"],
        risk_factors=xai["risk_factors"],
        positive_indicators=xai["positive_indicators"],
        actionable_recommendations=xai["actionable_recommendations"]
    )
    db.add(assessment_rec)
    db.flush()

    # 4. Save Rule Evaluations
    for rule in inf["rule_evaluations"]:
        rule_rec = RuleEvaluation(
            assessment_db_id=assessment_rec.id,
            rule_id=rule["rule_id"],
            rule_name=rule["rule_name"],
            category=rule["category"],
            condition=rule["condition"],
            result=rule["result"],
            risk_impact=rule["risk_impact"],
            actual_value=rule["actual_value"],
            details=rule["details"]
        )
        db.add(rule_rec)

    db.commit()
    db.refresh(loan_rec)

    # Build response
    return ApplicationDetailResponse(
        application_id=loan_rec.application_id,
        applicant_id=applicant_rec.applicant_id,
        full_name=applicant_rec.full_name,
        age=applicant_rec.age,
        city=applicant_rec.city,
        employment_type=applicant_rec.employment_type,
        employment_duration=applicant_rec.employment_duration,
        monthly_income=loan_rec.monthly_income,
        existing_emi=loan_rec.existing_emi,
        household_expenses=loan_rec.household_expenses,
        credit_score=loan_rec.credit_score,
        previous_default=loan_rec.previous_default,
        loan_amount=loan_rec.loan_amount,
        loan_tenure=loan_rec.loan_tenure,
        interest_rate=loan_rec.interest_rate,
        created_at=loan_rec.created_at.strftime("%Y-%m-%d %H:%M:%S"),
        assessment=AssessmentResponse(
            rule_assessment=assessment_rec.rule_assessment,
            risk_score=assessment_rec.risk_score,
            risk_level=assessment_rec.risk_level,
            bayesian_predicted_class=assessment_rec.bayesian_predicted_class,
            bayesian_confidence=assessment_rec.bayesian_confidence,
            bayesian_probabilities=assessment_rec.bayesian_probabilities,
            hybrid_classification=assessment_rec.hybrid_classification,
            confidence_score=assessment_rec.confidence_score,
            interaction_mode=assessment_rec.interaction_mode,
            decision_rationale=assessment_rec.decision_rationale,
            summary_narrative=assessment_rec.summary_narrative,
            bayesian_contribution=assessment_rec.bayesian_contribution,
            risk_factors=assessment_rec.risk_factors,
            positive_indicators=assessment_rec.positive_indicators,
            actionable_recommendations=assessment_rec.actionable_recommendations,
            rule_evaluations=[
                {
                    "rule_id": r.rule_id,
                    "rule_name": r.rule_name,
                    "category": r.category,
                    "condition": r.condition,
                    "result": r.result,
                    "risk_impact": r.risk_impact,
                    "actual_value": r.actual_value,
                    "details": r.details
                }
                for r in assessment_rec.rule_evaluations
            ],
            financial_metrics=fin,
            disclaimer=xai["disclaimer"]
        )
    )


@router.get("/applications", response_model=List[ApplicationListItem])
def list_applications(
    search: Optional[str] = None,
    classification: Optional[str] = None,
    employment_type: Optional[str] = None,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """
    Retrieve application history records with optional search, filtering, and ordering.
    """
    query = db.query(LoanApplication).join(Applicant).join(AssessmentResult).order_by(desc(LoanApplication.created_at))

    if search:
        search_pattern = f"%{search.strip()}%"
        query = query.filter(
            (LoanApplication.application_id.ilike(search_pattern)) |
            (Applicant.applicant_id.ilike(search_pattern)) |
            (Applicant.full_name.ilike(search_pattern)) |
            (Applicant.city.ilike(search_pattern))
        )

    if classification and classification != "All":
        query = query.filter(AssessmentResult.hybrid_classification == classification)

    if employment_type and employment_type != "All":
        query = query.filter(Applicant.employment_type == employment_type)

    loans = query.limit(limit).all()

    items = []
    for l in loans:
        items.append(ApplicationListItem(
            id=l.id,
            application_id=l.application_id,
            applicant_id=l.applicant.applicant_id,
            full_name=l.applicant.full_name,
            city=l.applicant.city,
            employment_type=l.applicant.employment_type,
            monthly_income=l.monthly_income,
            loan_amount=l.loan_amount,
            loan_tenure=l.loan_tenure,
            credit_score=l.credit_score,
            proposed_emi=l.proposed_emi,
            projected_dti=l.projected_dti,
            hybrid_classification=l.assessment.hybrid_classification if l.assessment else "Pending",
            confidence_score=l.assessment.confidence_score if l.assessment else 0.0,
            risk_level=l.assessment.risk_level if l.assessment else "Unknown",
            created_at=l.created_at.strftime("%Y-%m-%d %H:%M:%S")
        ))
    return items


@router.get("/applications/{id_or_code}", response_model=ApplicationDetailResponse)
def get_application(id_or_code: str, db: Session = Depends(get_db)):
    """
    Retrieve complete application and assessment report by ID or application_id code.
    """
    query = db.query(LoanApplication).filter(
        (LoanApplication.application_id == id_or_code) |
        (LoanApplication.id == (int(id_or_code) if id_or_code.isdigit() else -1))
    )
    loan_rec = query.first()

    if not loan_rec:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Application '{id_or_code}' not found."
        )

    applicant_rec = loan_rec.applicant
    assessment_rec = loan_rec.assessment

    return ApplicationDetailResponse(
        application_id=loan_rec.application_id,
        applicant_id=applicant_rec.applicant_id,
        full_name=applicant_rec.full_name,
        age=applicant_rec.age,
        city=applicant_rec.city,
        employment_type=applicant_rec.employment_type,
        employment_duration=applicant_rec.employment_duration,
        monthly_income=loan_rec.monthly_income,
        existing_emi=loan_rec.existing_emi,
        household_expenses=loan_rec.household_expenses,
        credit_score=loan_rec.credit_score,
        previous_default=loan_rec.previous_default,
        loan_amount=loan_rec.loan_amount,
        loan_tenure=loan_rec.loan_tenure,
        interest_rate=loan_rec.interest_rate,
        created_at=loan_rec.created_at.strftime("%Y-%m-%d %H:%M:%S"),
        assessment=AssessmentResponse(
            rule_assessment=assessment_rec.rule_assessment,
            risk_score=assessment_rec.risk_score,
            risk_level=assessment_rec.risk_level,
            bayesian_predicted_class=assessment_rec.bayesian_predicted_class,
            bayesian_confidence=assessment_rec.bayesian_confidence,
            bayesian_probabilities=assessment_rec.bayesian_probabilities,
            hybrid_classification=assessment_rec.hybrid_classification,
            confidence_score=assessment_rec.confidence_score,
            interaction_mode=assessment_rec.interaction_mode,
            decision_rationale=assessment_rec.decision_rationale,
            summary_narrative=assessment_rec.summary_narrative,
            bayesian_contribution=assessment_rec.bayesian_contribution,
            risk_factors=assessment_rec.risk_factors,
            positive_indicators=assessment_rec.positive_indicators,
            actionable_recommendations=assessment_rec.actionable_recommendations,
            rule_evaluations=[
                {
                    "rule_id": r.rule_id,
                    "rule_name": r.rule_name,
                    "category": r.category,
                    "condition": r.condition,
                    "result": r.result,
                    "risk_impact": r.risk_impact,
                    "actual_value": r.actual_value,
                    "details": r.details
                }
                for r in assessment_rec.rule_evaluations
            ],
            financial_metrics={
                "proposed_emi": loan_rec.proposed_emi,
                "existing_dti": loan_rec.existing_dti,
                "projected_dti": loan_rec.projected_dti,
                "disposable_income": loan_rec.disposable_income,
                "disposable_income_ratio": loan_rec.disposable_income_ratio
            },
            disclaimer=(
                "NOTICE: SmartLoan AI assessment is an academic demonstration combining expert systems "
                "with Gaussian Naive Bayes trained on synthetic datasets."
            )
        )
    )


@router.delete("/applications/{id_or_code}", status_code=status.HTTP_200_OK)
def delete_application(id_or_code: str, db: Session = Depends(get_db)):
    """
    Deletes an application and all associated assessment records.
    """
    query = db.query(LoanApplication).filter(
        (LoanApplication.application_id == id_or_code) |
        (LoanApplication.id == (int(id_or_code) if id_or_code.isdigit() else -1))
    )
    loan_rec = query.first()

    if not loan_rec:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Application '{id_or_code}' not found."
        )

    applicant_rec = loan_rec.applicant
    db.delete(loan_rec)
    if applicant_rec and len(applicant_rec.loan_applications) <= 1:
        db.delete(applicant_rec)
    db.commit()

    return {"status": "success", "message": f"Application '{id_or_code}' deleted successfully."}


@router.post("/predict", response_model=AssessmentResponse)
def predict_eligibility(payload: PredictRequest):
    """
    Perform on-the-fly AI assessment without persisting to the database.
    Useful for interactive loan calculators or eligibility simulations.
    """
    app_data = payload.model_dump()
    pipeline = run_ai_pipeline(app_data)
    fin = pipeline["financial_metrics"]
    inf = pipeline["inference_result"]
    bay = pipeline["bayesian_result"]
    hyb = pipeline["hybrid_result"]
    xai = pipeline["xai_report"]

    return AssessmentResponse(
        rule_assessment=inf["rule_assessment"],
        risk_score=inf["risk_score"],
        risk_level=inf["risk_level"],
        bayesian_predicted_class=bay["predicted_class"],
        bayesian_confidence=bay["confidence_score"],
        bayesian_probabilities=bay["class_probabilities"],
        hybrid_classification=hyb["hybrid_classification"],
        confidence_score=hyb["confidence_score"],
        interaction_mode=hyb["interaction_mode"],
        decision_rationale=hyb["decision_rationale"],
        summary_narrative=xai["summary_narrative"],
        bayesian_contribution=xai["bayesian_contribution"],
        risk_factors=xai["risk_factors"],
        positive_indicators=xai["positive_indicators"],
        actionable_recommendations=xai["actionable_recommendations"],
        rule_evaluations=[
            {
                "rule_id": r["rule_id"],
                "rule_name": r["rule_name"],
                "category": r["category"],
                "condition": r["condition"],
                "result": r["result"],
                "risk_impact": r["risk_impact"],
                "actual_value": r["actual_value"],
                "details": r["details"]
            }
            for r in inf["rule_evaluations"]
        ],
        financial_metrics=fin,
        disclaimer=xai["disclaimer"]
    )
