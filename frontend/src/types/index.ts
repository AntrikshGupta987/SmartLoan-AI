export interface ApplicantInput {
  full_name: string;
  age: number;
  city: string;
  employment_type: 'Salaried' | 'Self-employed';
  employment_duration: number;
  monthly_employment_income?: number;
  monthly_income: number;
  existing_emi: number;
  household_expenses: number;
  credit_score: number;
  previous_default: boolean;
  loan_amount: number;
  loan_tenure: number;
  interest_rate: number;
}

export interface RuleEvaluationItem {
  rule_id: string;
  rule_name: string;
  category: string;
  condition: string;
  result: 'Passed' | 'Review' | 'Failed';
  risk_impact: string;
  actual_value: string;
  details: string;
}

export interface FinancialMetrics {
  proposed_emi: number;
  existing_dti: number;
  projected_dti: number;
  disposable_income: number;
  disposable_income_ratio: number;
}

export interface AssessmentResponse {
  rule_assessment: string;
  risk_score: number;
  risk_level: 'Low' | 'Moderate' | 'High';
  bayesian_predicted_class: string;
  bayesian_confidence: number;
  bayesian_probabilities: Record<string, number>;
  hybrid_classification: 'Strong Candidate' | 'Conditional Candidate' | 'Further Review Required';
  confidence_score: number;
  interaction_mode: string;
  decision_rationale: string;
  summary_narrative: string;
  bayesian_contribution: string;
  risk_factors: string[];
  positive_indicators: string[];
  actionable_recommendations: string[];
  rule_evaluations: RuleEvaluationItem[];
  financial_metrics: FinancialMetrics;
  disclaimer: string;
}

export interface ApplicationDetail {
  application_id: string;
  applicant_id: string;
  full_name: string;
  age: number;
  city: string;
  employment_type: string;
  employment_duration: number;
  monthly_income: number;
  existing_emi: number;
  household_expenses: number;
  credit_score: number;
  previous_default: boolean;
  loan_amount: number;
  loan_tenure: number;
  interest_rate: number;
  created_at: string;
  assessment: AssessmentResponse;
}

export interface ApplicationListItem {
  id: number;
  application_id: string;
  applicant_id: string;
  full_name: string;
  city: string;
  employment_type: string;
  monthly_income: number;
  loan_amount: number;
  loan_tenure: number;
  credit_score: number;
  proposed_emi: number;
  projected_dti: number;
  hybrid_classification: 'Strong Candidate' | 'Conditional Candidate' | 'Further Review Required';
  confidence_score: number;
  risk_level: string;
  created_at: string;
}

export interface AnalyticsSummary {
  total_applications: number;
  strong_candidates: number;
  conditional_candidates: number;
  review_required: number;
  average_credit_score: number;
  average_loan_amount: number;
  average_projected_dti: number;
  classification_distribution: { name: string; value: number; color: string }[];
  credit_score_distribution: { range: string; count: number }[];
  income_vs_loan_scatter: {
    income: number;
    loanAmount: number;
    applicant: string;
    classification: string;
    creditScore: number;
  }[];
  employment_type_distribution: { type: string; count: number }[];
  risk_factor_distribution: { factor: string; frequency: number }[];
}

export interface ModelMetrics {
  model_name: string;
  algorithm: string;
  dataset_size: number;
  training_records: number;
  testing_records: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  confusion_matrix: number[][];
  classes: string[];
  class_metrics: Record<string, { precision: number; recall: number; f1_score: number }>;
  last_trained_timestamp: string;
}
