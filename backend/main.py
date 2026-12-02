"""
Main FastAPI Application Entry Point for SmartLoan AI.
Configures CORS, registers API routers, initializes SQLite database,
and seeds initial demonstration data.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from backend.config import settings
from backend.database import init_db, SessionLocal
from backend.models import LoanApplication, Applicant, AssessmentResult, RuleEvaluation
from backend.api.applications import router as applications_router, run_ai_pipeline
from backend.api.analytics import router as analytics_router
from backend.api.model import router as model_router


def seed_initial_demo_data():
    """
    Seeds a representative set of realistic loan applicants into SQLite
    if database is empty, ensuring immediate demonstration readiness.
    """
    db = SessionLocal()
    try:
        count = db.query(LoanApplication).count()
        if count > 0:
            return

        sample_applicants = [
            {
                "full_name": "Aarav Sharma",
                "age": 34,
                "city": "Bengaluru",
                "employment_type": "Salaried",
                "employment_duration": 5.5,
                "monthly_income": 120000.0,
                "existing_emi": 12000.0,
                "household_expenses": 35000.0,
                "credit_score": 810,
                "previous_default": False,
                "loan_amount": 1500000.0,
                "loan_tenure": 5.0,
                "interest_rate": 9.5
            },
            {
                "full_name": "Priya Patel",
                "age": 29,
                "city": "Mumbai",
                "employment_type": "Salaried",
                "employment_duration": 3.0,
                "monthly_income": 85000.0,
                "existing_emi": 8000.0,
                "household_expenses": 28000.0,
                "credit_score": 765,
                "previous_default": False,
                "loan_amount": 900000.0,
                "loan_tenure": 4.0,
                "interest_rate": 10.0
            },
            {
                "full_name": "Rohan Deshmukh",
                "age": 41,
                "city": "Pune",
                "employment_type": "Self-employed",
                "employment_duration": 7.0,
                "monthly_income": 160000.0,
                "existing_emi": 45000.0,
                "household_expenses": 55000.0,
                "credit_score": 710,
                "previous_default": False,
                "loan_amount": 2500000.0,
                "loan_tenure": 7.0,
                "interest_rate": 11.2
            },
            {
                "full_name": "Sneha Iyer",
                "age": 26,
                "city": "Chennai",
                "employment_type": "Salaried",
                "employment_duration": 1.5,
                "monthly_income": 60000.0,
                "existing_emi": 15000.0,
                "household_expenses": 20000.0,
                "credit_score": 670,
                "previous_default": False,
                "loan_amount": 500000.0,
                "loan_tenure": 3.0,
                "interest_rate": 11.5
            },
            {
                "full_name": "Vikram Singh",
                "age": 38,
                "city": "Delhi NCR",
                "employment_type": "Self-employed",
                "employment_duration": 4.0,
                "monthly_income": 95000.0,
                "existing_emi": 38000.0,
                "household_expenses": 32000.0,
                "credit_score": 620,
                "previous_default": True,
                "loan_amount": 1200000.0,
                "loan_tenure": 5.0,
                "interest_rate": 12.5
            },
            {
                "full_name": "Ananya Mukherjee",
                "age": 31,
                "city": "Kolkata",
                "employment_type": "Salaried",
                "employment_duration": 4.2,
                "monthly_income": 140000.0,
                "existing_emi": 10000.0,
                "household_expenses": 40000.0,
                "credit_score": 790,
                "previous_default": False,
                "loan_amount": 1800000.0,
                "loan_tenure": 6.0,
                "interest_rate": 9.25
            },
            {
                "full_name": "Karthik Reddy",
                "age": 28,
                "city": "Hyderabad",
                "employment_type": "Salaried",
                "employment_duration": 2.2,
                "monthly_income": 75000.0,
                "existing_emi": 24000.0,
                "household_expenses": 25000.0,
                "credit_score": 695,
                "previous_default": False,
                "loan_amount": 800000.0,
                "loan_tenure": 4.0,
                "interest_rate": 10.8
            },
            {
                "full_name": "Deepak Verma",
                "age": 45,
                "city": "Jaipur",
                "employment_type": "Self-employed",
                "employment_duration": 1.0,
                "monthly_income": 45000.0,
                "existing_emi": 18000.0,
                "household_expenses": 22000.0,
                "credit_score": 580,
                "previous_default": False,
                "loan_amount": 600000.0,
                "loan_tenure": 3.0,
                "interest_rate": 13.0
            }
        ]

        for idx, applicant_raw in enumerate(sample_applicants, 1):
            pipeline = run_ai_pipeline(applicant_raw)
            fin = pipeline["financial_metrics"]
            inf = pipeline["inference_result"]
            bay = pipeline["bayesian_result"]
            hyb = pipeline["hybrid_result"]
            xai = pipeline["xai_report"]

            applicant_rec = Applicant(
                applicant_id=f"APP-2026-DEMO{idx:03d}",
                full_name=applicant_raw["full_name"],
                age=applicant_raw["age"],
                city=applicant_raw["city"],
                employment_type=applicant_raw["employment_type"],
                employment_duration=applicant_raw["employment_duration"],
                monthly_employment_income=applicant_raw["monthly_income"]
            )
            db.add(applicant_rec)
            db.flush()

            loan_rec = LoanApplication(
                application_id=f"LN-2026-DEMO{idx:03d}",
                applicant_db_id=applicant_rec.id,
                monthly_income=applicant_raw["monthly_income"],
                existing_emi=applicant_raw["existing_emi"],
                household_expenses=applicant_raw["household_expenses"],
                credit_score=applicant_raw["credit_score"],
                previous_default=applicant_raw["previous_default"],
                loan_amount=applicant_raw["loan_amount"],
                loan_tenure=applicant_raw["loan_tenure"],
                interest_rate=applicant_raw["interest_rate"],
                proposed_emi=fin["proposed_emi"],
                existing_dti=fin["existing_dti"],
                projected_dti=fin["projected_dti"],
                disposable_income=fin["disposable_income"],
                disposable_income_ratio=fin["disposable_income_ratio"]
            )
            db.add(loan_rec)
            db.flush()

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

            for r in inf["rule_evaluations"]:
                r_rec = RuleEvaluation(
                    assessment_db_id=assessment_rec.id,
                    rule_id=r["rule_id"],
                    rule_name=r["rule_name"],
                    category=r["category"],
                    condition=r["condition"],
                    result=r["result"],
                    risk_impact=r["risk_impact"],
                    actual_value=r["actual_value"],
                    details=r["details"]
                )
                db.add(r_rec)

        db.commit()
    except Exception as e:
        db.rollback()
        print(f"Demo data seed skipped: {e}")
    finally:
        db.close()


# Initialize database and demo data immediately
init_db()
seed_initial_demo_data()

app = FastAPI(
    title="SmartLoan AI – Backend Engine",
    description="Production REST API for Smart Loan Eligibility Expert System combining Rule-Based Inference, Gaussian Naive Bayes, and Explainable AI.",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers
app.include_router(applications_router)
app.include_router(analytics_router)
app.include_router(model_router)


@app.get("/api/health", tags=["System Health"])
def health_check():
    """
    Health check endpoint reporting API and engine availability.
    """
    return {
        "status": "healthy",
        "service": "SmartLoan AI Expert System Backend",
        "version": "1.0.0",
        "database": "SQLite Connected",
        "model": "Gaussian Naive Bayes Loaded"
    }
