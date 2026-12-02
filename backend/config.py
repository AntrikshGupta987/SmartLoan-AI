import os
from typing import Optional
from dotenv import load_dotenv

# Load .env if present
load_dotenv()


class Settings:
    # API Settings
    API_HOST: str = os.getenv("API_HOST", "127.0.0.1")
    API_PORT: int = int(os.getenv("API_PORT", "8000"))
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:5173")
    
    # Database Settings
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./database/smartloan.db")
    
    # Model & Dataset Paths
    MODEL_PATH: str = os.getenv("MODEL_PATH", "backend/trained_models/gaussian_nb_model.joblib")
    DATASET_PATH: str = os.getenv("DATASET_PATH", "backend/dataset/synthetic_loan_data.csv")
    
    # Financial Expert System Thresholds
    CREDIT_SCORE_THRESHOLD: int = int(os.getenv("CREDIT_SCORE_THRESHOLD", "750"))
    CREDIT_SCORE_BORDERLINE: int = int(os.getenv("CREDIT_SCORE_BORDERLINE", "650"))
    MIN_EMPLOYMENT_DURATION: float = float(os.getenv("MIN_EMPLOYMENT_DURATION", "2.0"))  # years
    MAX_DEBT_TO_INCOME_RATIO: float = float(os.getenv("MAX_DEBT_TO_INCOME_RATIO", "40.0"))  # percentage (%)
    MAX_PROJECTED_DTI_RATIO: float = float(os.getenv("MAX_PROJECTED_DTI_RATIO", "50.0"))  # percentage (%)
    MIN_MONTHLY_INCOME: float = float(os.getenv("MIN_MONTHLY_INCOME", "25000.0"))  # INR
    MIN_DISPOSABLE_INCOME_RATIO: float = float(os.getenv("MIN_DISPOSABLE_INCOME_RATIO", "20.0"))  # % of income remaining


settings = Settings()
