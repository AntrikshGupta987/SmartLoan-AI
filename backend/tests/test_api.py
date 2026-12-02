"""
Integration tests for FastAPI route handlers and database persistence.
"""
import pytest
from backend.main import health_check
from backend.database import SessionLocal
from backend.api.model import get_model_metrics
from backend.api.applications import (
    predict_eligibility,
    submit_application,
    list_applications,
    get_application,
    delete_application
)
from backend.api.analytics import get_dashboard_analytics
from backend.schemas import ApplicationCreate, PredictRequest


@pytest.fixture
def db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def test_health_endpoint():
    res = health_check()
    assert res["status"] == "healthy"
    assert "service" in res


def test_model_metrics_endpoint(db_session):
    res = get_model_metrics(db=db_session)
    assert res.dataset_size >= 5000
    assert res.accuracy > 0.65
    assert len(res.confusion_matrix) == 3


def test_predict_endpoint():
    payload = PredictRequest(
        monthly_income=95000.0,
        existing_emi=12000.0,
        household_expenses=28000.0,
        credit_score=780,
        previous_default=False,
        loan_amount=1000000.0,
        loan_tenure=5.0,
        interest_rate=9.5,
        employment_type="Salaried",
        employment_duration=4.0,
        age=30
    )
    res = predict_eligibility(payload)
    assert res.hybrid_classification in ["Strong Candidate", "Conditional Candidate", "Further Review Required"]
    assert len(res.rule_evaluations) >= 6
    assert len(res.actionable_recommendations) >= 0


def test_application_lifecycle(db_session):
    # 1. Submit application
    payload = ApplicationCreate(
        full_name="Test Integration Applicant",
        age=32,
        city="Bengaluru",
        employment_type="Salaried",
        employment_duration=4.5,
        monthly_income=110000.0,
        existing_emi=15000.0,
        household_expenses=32000.0,
        credit_score=795,
        previous_default=False,
        loan_amount=1200000.0,
        loan_tenure=5.0,
        interest_rate=9.8
    )
    created = submit_application(payload, db=db_session)
    app_id = created.application_id
    assert app_id.startswith("LN-")

    # 2. Get specific application
    detail = get_application(app_id, db=db_session)
    assert detail.full_name == "Test Integration Applicant"
    assert detail.assessment.hybrid_classification in [
        "Strong Candidate", "Conditional Candidate", "Further Review Required"
    ]

    # 3. Check list endpoint includes it
    items = list_applications(search="Integration", db=db_session)
    assert any(i.application_id == app_id for i in items)

    # 4. Check dashboard analytics includes it
    analytics = get_dashboard_analytics(db=db_session)
    assert analytics.total_applications >= 1

    # 5. Delete application
    del_res = delete_application(app_id, db=db_session)
    assert del_res["status"] == "success"
