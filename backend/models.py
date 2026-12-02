"""
SQLAlchemy ORM Models for SmartLoan AI.
Defines schemas for applicants, loan applications, AI assessments,
rule evaluations, and model training metrics.
"""
from datetime import datetime
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
    Text,
    JSON
)
from sqlalchemy.orm import relationship
from backend.database import Base


class Applicant(Base):
    __tablename__ = "applicants"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    applicant_id = Column(String(50), unique=True, index=True, nullable=False)
    full_name = Column(String(100), nullable=False)
    age = Column(Integer, nullable=False)
    city = Column(String(100), nullable=False)
    employment_type = Column(String(50), nullable=False)  # Salaried / Self-employed
    employment_duration = Column(Float, nullable=False)  # in years
    monthly_employment_income = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    loan_applications = relationship("LoanApplication", back_populates="applicant", cascade="all, delete-orphan")


class LoanApplication(Base):
    __tablename__ = "loan_applications"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    application_id = Column(String(50), unique=True, index=True, nullable=False)
    applicant_db_id = Column(Integer, ForeignKey("applicants.id", ondelete="CASCADE"), nullable=False)
    
    # Financial Inputs
    monthly_income = Column(Float, nullable=False)
    existing_emi = Column(Float, default=0.0)
    household_expenses = Column(Float, default=0.0)
    credit_score = Column(Integer, nullable=False)
    previous_default = Column(Boolean, default=False)
    
    # Loan Details
    loan_amount = Column(Float, nullable=False)
    loan_tenure = Column(Float, nullable=False)  # Years
    interest_rate = Column(Float, nullable=False)  # Annual %

    # Calculated Financial Indicators
    proposed_emi = Column(Float, nullable=False)
    existing_dti = Column(Float, nullable=False)
    projected_dti = Column(Float, nullable=False)
    disposable_income = Column(Float, nullable=False)
    disposable_income_ratio = Column(Float, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    applicant = relationship("Applicant", back_populates="loan_applications")
    assessment = relationship("AssessmentResult", back_populates="loan_application", uselist=False, cascade="all, delete-orphan")


class AssessmentResult(Base):
    __tablename__ = "assessment_results"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    application_db_id = Column(Integer, ForeignKey("loan_applications.id", ondelete="CASCADE"), unique=True, nullable=False)

    # Rule Engine Outcomes
    rule_assessment = Column(String(50), nullable=False)
    risk_score = Column(Float, nullable=False)
    risk_level = Column(String(20), nullable=False)  # Low / Moderate / High

    # Bayesian Model Outcomes
    bayesian_predicted_class = Column(String(50), nullable=False)
    bayesian_confidence = Column(Float, nullable=False)
    bayesian_probabilities = Column(JSON, nullable=False)  # {"Strong Candidate": 0.8, ...}

    # Hybrid Decision Outcomes
    hybrid_classification = Column(String(50), nullable=False)  # Strong Candidate / Conditional Candidate / Further Review Required
    confidence_score = Column(Float, nullable=False)
    interaction_mode = Column(String(100), nullable=False)
    decision_rationale = Column(Text, nullable=False)

    # Explainable AI Package
    summary_narrative = Column(Text, nullable=False)
    bayesian_contribution = Column(Text, nullable=False)
    risk_factors = Column(JSON, nullable=False)  # List[str]
    positive_indicators = Column(JSON, nullable=False)  # List[str]
    actionable_recommendations = Column(JSON, nullable=False)  # List[str]

    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    loan_application = relationship("LoanApplication", back_populates="assessment")
    rule_evaluations = relationship("RuleEvaluation", back_populates="assessment", cascade="all, delete-orphan")


class RuleEvaluation(Base):
    __tablename__ = "rule_evaluations"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    assessment_db_id = Column(Integer, ForeignKey("assessment_results.id", ondelete="CASCADE"), nullable=False)
    
    rule_id = Column(String(50), nullable=False)
    rule_name = Column(String(100), nullable=False)
    category = Column(String(50), nullable=False)
    condition = Column(String(255), nullable=False)
    result = Column(String(20), nullable=False)  # Passed / Review / Failed
    risk_impact = Column(String(50), nullable=False)  # Reduces Risk / Moderate Risk / Increases Risk
    actual_value = Column(String(100), nullable=False)
    details = Column(Text, nullable=False)

    # Relationships
    assessment = relationship("AssessmentResult", back_populates="rule_evaluations")


class ModelTrainingInfo(Base):
    __tablename__ = "model_training_info"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    model_name = Column(String(100), nullable=False)
    algorithm = Column(String(100), nullable=False)
    dataset_size = Column(Integer, nullable=False)
    training_records = Column(Integer, nullable=False)
    testing_records = Column(Integer, nullable=False)
    accuracy = Column(Float, nullable=False)
    precision = Column(Float, nullable=False)
    recall = Column(Float, nullable=False)
    f1_score = Column(Float, nullable=False)
    confusion_matrix = Column(JSON, nullable=False)
    class_metrics = Column(JSON, nullable=False)
    trained_at = Column(DateTime, default=datetime.utcnow)
