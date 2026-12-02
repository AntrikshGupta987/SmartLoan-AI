"""
Pydantic Request and Response Schemas for SmartLoan AI API.
Provides strict validation, descriptive error responses, and clean serialization.
"""
from datetime import datetime
from typing import Dict, Any, List, Optional
from pydantic import BaseModel, Field, field_validator


class ApplicationCreate(BaseModel):
    # Personal Details
    full_name: str = Field(..., min_length=2, max_length=100, description="Full Name of the applicant")
    age: int = Field(..., ge=18, le=100, description="Applicant age in years (18-100)")
    city: str = Field(..., min_length=2, max_length=100, description="City of residence")
    
    # Employment Details
    employment_type: str = Field("Salaried", description="Employment Type (Salaried / Self-employed)")
    employment_duration: float = Field(..., ge=0.0, le=60.0, description="Employment tenure in years")
    monthly_employment_income: Optional[float] = Field(None, description="Employment income (defaults to monthly_income if not provided)")
    
    # Financial Details
    monthly_income: float = Field(..., gt=0, description="Gross monthly income in INR")
    existing_emi: float = Field(0.0, ge=0.0, description="Existing monthly debt obligations in INR")
    household_expenses: float = Field(0.0, ge=0.0, description="Estimated monthly household expenses in INR")
    credit_score: int = Field(..., ge=300, le=900, description="Credit Bureau Score (300 to 900)")
    previous_default: bool = Field(False, description="Whether the applicant had past credit/loan defaults")

    # Loan Details
    loan_amount: float = Field(..., gt=0, description="Requested principal loan amount in INR")
    loan_tenure: float = Field(..., gt=0, le=35.0, description="Loan tenure in years")
    interest_rate: float = Field(..., gt=0, le=50.0, description="Annual nominal interest rate in %")

    @field_validator("employment_type")
    @classmethod
    def validate_emp_type(cls, v: str) -> str:
        if v not in ["Salaried", "Self-employed"]:
            raise ValueError("Employment type must be either 'Salaried' or 'Self-employed'")
        return v


class PredictRequest(BaseModel):
    """Schema for direct AI assessment generation without persistent DB storage."""
    monthly_income: float = Field(..., gt=0)
    existing_emi: float = Field(0.0, ge=0.0)
    household_expenses: float = Field(0.0, ge=0.0)
    credit_score: int = Field(..., ge=300, le=900)
    previous_default: bool = Field(False)
    loan_amount: float = Field(..., gt=0)
    loan_tenure: float = Field(..., gt=0, le=35.0)
    interest_rate: float = Field(..., gt=0, le=50.0)
    employment_type: str = Field("Salaried")
    employment_duration: float = Field(..., ge=0.0)
    age: int = Field(28, ge=18, le=100)


class FinancialMetricsResponse(BaseModel):
    proposed_emi: float
    existing_dti: float
    projected_dti: float
    disposable_income: float
    disposable_income_ratio: float


class RuleEvaluationItem(BaseModel):
    rule_id: str
    rule_name: str
    category: str
    condition: str
    result: str  # Passed, Review, Failed
    risk_impact: str
    actual_value: str
    details: str


class AssessmentResponse(BaseModel):
    rule_assessment: str
    risk_score: float
    risk_level: str
    bayesian_predicted_class: str
    bayesian_confidence: float
    bayesian_probabilities: Dict[str, float]
    hybrid_classification: str
    confidence_score: float
    interaction_mode: str
    decision_rationale: str
    summary_narrative: str
    bayesian_contribution: str
    risk_factors: List[str]
    positive_indicators: List[str]
    actionable_recommendations: List[str]
    rule_evaluations: List[RuleEvaluationItem]
    financial_metrics: FinancialMetricsResponse
    disclaimer: str


class ApplicationDetailResponse(BaseModel):
    application_id: str
    applicant_id: str
    full_name: str
    age: int
    city: str
    employment_type: str
    employment_duration: float
    monthly_income: float
    existing_emi: float
    household_expenses: float
    credit_score: int
    previous_default: bool
    loan_amount: float
    loan_tenure: float
    interest_rate: float
    created_at: str
    assessment: AssessmentResponse


class ApplicationListItem(BaseModel):
    id: int
    application_id: str
    applicant_id: str
    full_name: str
    city: str
    employment_type: str
    monthly_income: float
    loan_amount: float
    loan_tenure: float
    credit_score: int
    proposed_emi: float
    projected_dti: float
    hybrid_classification: str
    confidence_score: float
    risk_level: str
    created_at: str


class AnalyticsSummaryResponse(BaseModel):
    total_applications: int
    strong_candidates: int
    conditional_candidates: int
    review_required: int
    average_credit_score: float
    average_loan_amount: float
    average_projected_dti: float
    classification_distribution: List[Dict[str, Any]]
    credit_score_distribution: List[Dict[str, Any]]
    income_vs_loan_scatter: List[Dict[str, Any]]
    employment_type_distribution: List[Dict[str, Any]]
    risk_factor_distribution: List[Dict[str, Any]]


class ModelMetricsResponse(BaseModel):
    model_name: str
    algorithm: str
    dataset_size: int
    training_records: int
    testing_records: int
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    confusion_matrix: List[List[int]]
    classes: List[str]
    class_metrics: Dict[str, Dict[str, float]]
    last_trained_timestamp: str
