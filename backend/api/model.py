"""
Machine Learning Model Management API for SmartLoan AI.
Provides endpoints to inspect Gaussian Naive Bayes performance metrics
and trigger on-demand model retraining.
"""
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import ModelTrainingInfo
from backend.schemas import ModelMetricsResponse
from backend.ai.bayesian_model import bayesian_model

router = APIRouter(prefix="/api/model", tags=["Machine Learning"])


@router.get("/metrics", response_model=ModelMetricsResponse)
def get_model_metrics(db: Session = Depends(get_db)):
    """
    Returns current Gaussian Naive Bayes performance metrics, confusion matrix,
    dataset split counts, and training metadata.
    """
    metrics = bayesian_model.get_metrics()
    return ModelMetricsResponse(
        model_name=metrics.get("model_name", "Gaussian Naive Bayes"),
        algorithm=metrics.get("algorithm", "Gaussian Naive Bayes"),
        dataset_size=metrics.get("dataset_size", 0),
        training_records=metrics.get("training_records", 0),
        testing_records=metrics.get("testing_records", 0),
        accuracy=metrics.get("accuracy", 0.0),
        precision=metrics.get("precision", 0.0),
        recall=metrics.get("recall", 0.0),
        f1_score=metrics.get("f1_score", 0.0),
        confusion_matrix=metrics.get("confusion_matrix", []),
        classes=metrics.get("classes", []),
        class_metrics=metrics.get("class_metrics", {}),
        last_trained_timestamp=metrics.get("last_trained_timestamp", "N/A")
    )


@router.post("/train", response_model=ModelMetricsResponse, status_code=status.HTTP_200_OK)
def retrain_model(db: Session = Depends(get_db)):
    """
    Retrains the Gaussian Naive Bayes model on a freshly generated synthetic dataset,
    re-evaluates all performance metrics, persists the model via Joblib, and logs
    the training run in SQLite.
    """
    # Generate fresh synthetic dataset with 6,000 records
    df = bayesian_model.generate_synthetic_dataset(n_samples=6000)
    metrics = bayesian_model.train_and_evaluate(df=df)

    # Persist log in database
    log_rec = ModelTrainingInfo(
        model_name=metrics["model_name"],
        algorithm=metrics["algorithm"],
        dataset_size=metrics["dataset_size"],
        training_records=metrics["training_records"],
        testing_records=metrics["testing_records"],
        accuracy=metrics["accuracy"],
        precision=metrics["precision"],
        recall=metrics["recall"],
        f1_score=metrics["f1_score"],
        confusion_matrix=metrics["confusion_matrix"],
        class_metrics=metrics["class_metrics"]
    )
    db.add(log_rec)
    db.commit()

    return ModelMetricsResponse(
        model_name=metrics["model_name"],
        algorithm=metrics["algorithm"],
        dataset_size=metrics["dataset_size"],
        training_records=metrics["training_records"],
        testing_records=metrics["testing_records"],
        accuracy=metrics["accuracy"],
        precision=metrics["precision"],
        recall=metrics["recall"],
        f1_score=metrics["f1_score"],
        confusion_matrix=metrics["confusion_matrix"],
        classes=metrics["classes"],
        class_metrics=metrics["class_metrics"],
        last_trained_timestamp=metrics["last_trained_timestamp"]
    )
