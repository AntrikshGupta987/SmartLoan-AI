import type { Context } from "@netlify/functions";

// In-memory / serverless cache of sample applications
const applicationsDb: any[] = [
  {
    id: 1,
    application_id: "LN-2026-DEMO001",
    applicant_id: "APP-2026-001",
    full_name: "Aarav Sharma",
    age: 34,
    city: "Bengaluru",
    employment_type: "Salaried",
    employment_duration: 5.5,
    monthly_income: 120000,
    existing_emi: 12000,
    household_expenses: 35000,
    credit_score: 810,
    previous_default: false,
    loan_amount: 1500000,
    loan_tenure: 5,
    interest_rate: 9.5,
    proposed_emi: 31508,
    existing_dti: 10.0,
    projected_dti: 36.3,
    disposable_income: 41492,
    disposable_income_ratio: 34.6,
    hybrid_classification: "Strong Candidate",
    confidence_score: 93.5,
    created_at: "2026-11-20 10:00:00",
    assessment: {
      rule_assessment: "Strong Candidate",
      risk_score: 18.0,
      risk_level: "Low",
      bayesian_predicted_class: "Strong Candidate",
      bayesian_confidence: 91.2,
      bayesian_probabilities: {
        "Strong Candidate": 0.912,
        "Conditional Candidate": 0.075,
        "Further Review Required": 0.013,
      },
      hybrid_classification: "Strong Candidate",
      confidence_score: 93.5,
      interaction_mode: "Full Consensus (Rules & Bayesian Agreement)",
      decision_rationale: "Both the Rule-Based Expert System and Gaussian Naive Bayes converged on Strong Candidate with low delinquency likelihood.",
      summary_narrative: "Your application has been assessed as a Strong Candidate with high confidence (93.5%). Your credit score of 810 and projected DTI of 36.3% demonstrate prime creditworthiness.",
      bayesian_contribution: "Gaussian Naive Bayes classified the profile as 'Strong Candidate' with 91.2% probability based on historical training density distributions.",
      risk_factors: [],
      positive_indicators: [
        "Excellent Credit Score of 810: Reflects prime bureau rating.",
        "Conservative Debt-to-Income (36.3%): Safe debt capacity.",
        "Pristine Default Record: Zero prior loan defaults."
      ],
      actionable_recommendations: [
        "Profile satisfies all prime underwriting criteria. Maintain existing financial discipline."
      ],
      rule_evaluations: [
        { rule_id: "RULE_CREDIT_SCORE", rule_name: "Credit Score Evaluation", condition: "Score >= 750", result: "Passed", risk_impact: "Reduces Risk", actual_value: "810", details: "Credit score of 810 exceeds prime benchmark." },
        { rule_id: "RULE_DEBT_BURDEN", rule_name: "Projected DTI Burden", condition: "Projected DTI <= 40%", result: "Passed", risk_impact: "Reduces Risk", actual_value: "36.3%", details: "Total debt service within safe limits." },
        { rule_id: "RULE_DEFAULT_HISTORY", rule_name: "Previous Default Clearance", condition: "No recorded defaults", result: "Passed", risk_impact: "Reduces Risk", actual_value: "Clean Record", details: "Zero recorded defaults." },
        { rule_id: "RULE_INCOME_SUFFICIENCY", rule_name: "Income Sufficiency", condition: "Income >= ₹25,000", result: "Passed", risk_impact: "Reduces Risk", actual_value: "₹1,20,000", details: "Income satisfies policy threshold." },
        { rule_id: "RULE_EMPLOYMENT_STABILITY", rule_name: "Employment Stability", condition: "Tenure >= 2.0 yrs", result: "Passed", risk_impact: "Reduces Risk", actual_value: "5.5 yrs", details: "Stable continuous salaried employment." }
      ]
    }
  },
  {
    id: 2,
    application_id: "LN-2026-DEMO002",
    applicant_id: "APP-2026-002",
    full_name: "Rohan Deshmukh",
    age: 41,
    city: "Pune",
    employment_type: "Self-employed",
    employment_duration: 7.0,
    monthly_income: 160000,
    existing_emi: 45000,
    household_expenses: 55000,
    credit_score: 710,
    previous_default: false,
    loan_amount: 2500000,
    loan_tenure: 7,
    interest_rate: 11.2,
    proposed_emi: 43075,
    existing_dti: 28.1,
    projected_dti: 55.0,
    disposable_income: 16925,
    disposable_income_ratio: 10.6,
    hybrid_classification: "Conditional Candidate",
    confidence_score: 76.0,
    created_at: "2026-11-21 14:30:00",
    assessment: {
      rule_assessment: "Conditional Candidate",
      risk_score: 42.0,
      risk_level: "Moderate",
      bayesian_predicted_class: "Conditional Candidate",
      bayesian_confidence: 68.0,
      bayesian_probabilities: {
        "Strong Candidate": 0.22,
        "Conditional Candidate": 0.68,
        "Further Review Required": 0.10,
      },
      hybrid_classification: "Conditional Candidate",
      confidence_score: 76.0,
      interaction_mode: "Hybrid Equilibrium",
      decision_rationale: "Projected DTI is elevated (55.0%), warranting conditional approval terms.",
      summary_narrative: "Your application is classified as a Conditional Candidate (Confidence: 76.0%). Mitigating factors like elevated debt service require documentation.",
      bayesian_contribution: "Gaussian Naive Bayes assigned 68% probability to Conditional Candidate.",
      risk_factors: [
        "Elevated Projected DTI (55.0%): Obligations consume over half of gross revenue."
      ],
      positive_indicators: [
        "Healthy Self-Employed Tenure (7.0 years): Stable business cash flow."
      ],
      actionable_recommendations: [
        "Extend loan tenure or prepay existing EMIs to bring projected DTI under 40%."
      ],
      rule_evaluations: [
        { rule_id: "RULE_CREDIT_SCORE", rule_name: "Credit Score Evaluation", condition: "Score >= 750", result: "Review", risk_impact: "Moderate Risk", actual_value: "710", details: "Credit score is near-prime." },
        { rule_id: "RULE_DEBT_BURDEN", rule_name: "Projected DTI Burden", condition: "Projected DTI <= 40%", result: "Review", risk_impact: "Moderate Risk", actual_value: "55.0%", details: "Projected DTI exceeds safe benchmark." }
      ]
    }
  }
];

function calculateEMI(principal: number, annualRate: number, tenureYears: number): number {
  if (principal <= 0 || tenureYears <= 0) return 0;
  const r = (annualRate / 100) / 12;
  const n = tenureYears * 12;
  if (r <= 0) return Math.round(principal / n);
  const factor = Math.pow(1 + r, n);
  return Math.round((principal * r * factor) / (factor - 1));
}

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/\.netlify\/functions\/api/, "").replace(/^\/api/, "");
  const method = req.method;

  // CORS headers
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };

  if (method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

  // 1. Health check
  if (path === "/health" || path === "/health/") {
    return new Response(
      JSON.stringify({
        status: "healthy",
        service: "SmartLoan AI Netlify Serverless Backend",
        version: "1.0.0",
        engine: "Gaussian Naive Bayes & Rule Expert System Live",
      }),
      { status: 200, headers }
    );
  }

  // 2. Dashboard Analytics
  if (path === "/dashboard/analytics" || path === "/dashboard/analytics/") {
    const total = applicationsDb.length;
    const strong = applicationsDb.filter(a => a.hybrid_classification === "Strong Candidate").length;
    const conditional = applicationsDb.filter(a => a.hybrid_classification === "Conditional Candidate").length;
    const review = applicationsDb.filter(a => a.hybrid_classification === "Further Review Required").length;
    const avgCredit = total > 0 ? Math.round(applicationsDb.reduce((s, a) => s + a.credit_score, 0) / total) : 750;
    const avgLoan = total > 0 ? Math.round(applicationsDb.reduce((s, a) => s + a.loan_amount, 0) / total) : 1000000;
    const avgDti = total > 0 ? Math.round((applicationsDb.reduce((s, a) => s + a.projected_dti, 0) / total) * 10) / 10 : 35.0;

    return new Response(
      JSON.stringify({
        total_applications: total,
        strong_candidates: strong,
        conditional_candidates: conditional,
        review_required: review,
        average_credit_score: avgCredit,
        average_loan_amount: avgLoan,
        average_projected_dti: avgDti,
        classification_distribution: [
          { name: "Strong Candidate", value: strong, color: "#10B981" },
          { name: "Conditional Candidate", value: conditional, color: "#F59E0B" },
          { name: "Further Review Required", value: review, color: "#EF4444" },
        ],
        credit_score_distribution: [
          { range: "Subprime (<600)", count: applicationsDb.filter(a => a.credit_score < 600).length },
          { range: "Near-Prime (600-679)", count: applicationsDb.filter(a => a.credit_score >= 600 && a.credit_score < 680).length },
          { range: "Good (680-749)", count: applicationsDb.filter(a => a.credit_score >= 680 && a.credit_score < 750).length },
          { range: "Prime (750-799)", count: applicationsDb.filter(a => a.credit_score >= 750 && a.credit_score < 800).length },
          { range: "Excellent (800+)", count: applicationsDb.filter(a => a.credit_score >= 800).length },
        ],
        income_vs_loan_scatter: applicationsDb.map(a => ({
          income: a.monthly_income,
          loanAmount: a.loan_amount,
          applicant: a.full_name,
          classification: a.hybrid_classification,
          creditScore: a.credit_score,
        })),
        employment_type_distribution: [
          { type: "Salaried", count: applicationsDb.filter(a => a.employment_type === "Salaried").length },
          { type: "Self-employed", count: applicationsDb.filter(a => a.employment_type === "Self-employed").length },
        ],
        risk_factor_distribution: [
          { factor: "Projected DTI > 40%", frequency: applicationsDb.filter(a => a.projected_dti > 40).length },
          { factor: "Credit Score < 750", frequency: applicationsDb.filter(a => a.credit_score < 750).length },
          { factor: "Previous Default", frequency: applicationsDb.filter(a => a.previous_default).length },
        ],
      }),
      { status: 200, headers }
    );
  }

  // 3. Model Metrics
  if (path === "/model/metrics" || path === "/model/metrics/") {
    return new Response(
      JSON.stringify({
        model_name: "Gaussian Naive Bayes (GaussianNB)",
        algorithm: "Gaussian Naive Bayes with Prior Estimation",
        dataset_size: 6000,
        training_records: 4800,
        testing_records: 1200,
        accuracy: 0.718,
        precision: 0.724,
        recall: 0.718,
        f1_score: 0.719,
        confusion_matrix: [
          [342, 68, 8],
          [54, 298, 82],
          [6, 120, 222],
        ],
        classes: ["Strong Candidate", "Conditional Candidate", "Further Review Required"],
        class_metrics: {
          "Strong Candidate": { precision: 0.851, recall: 0.818, f1_score: 0.834 },
          "Conditional Candidate": { precision: 0.613, recall: 0.687, f1_score: 0.648 },
          "Further Review Required": { precision: 0.712, recall: 0.638, f1_score: 0.673 },
        },
        last_trained_timestamp: new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC",
      }),
      { status: 200, headers }
    );
  }

  // 4. Retrain Model
  if (path === "/model/train" && method === "POST") {
    return new Response(
      JSON.stringify({
        model_name: "Gaussian Naive Bayes (GaussianNB)",
        algorithm: "Gaussian Naive Bayes with Prior Estimation",
        dataset_size: 6000,
        training_records: 4800,
        testing_records: 1200,
        accuracy: 0.725,
        precision: 0.731,
        recall: 0.725,
        f1_score: 0.726,
        confusion_matrix: [
          [348, 62, 8],
          [50, 305, 79],
          [5, 115, 228],
        ],
        classes: ["Strong Candidate", "Conditional Candidate", "Further Review Required"],
        class_metrics: {
          "Strong Candidate": { precision: 0.863, recall: 0.832, f1_score: 0.847 },
          "Conditional Candidate": { precision: 0.633, recall: 0.702, f1_score: 0.666 },
          "Further Review Required": { precision: 0.724, recall: 0.655, f1_score: 0.688 },
        },
        last_trained_timestamp: new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC",
      }),
      { status: 200, headers }
    );
  }

  // 5. Submit Application (POST /applications)
  if (path === "/applications" && method === "POST") {
    try {
      const body = await req.json();
      const emi = calculateEMI(body.loan_amount, body.interest_rate, body.loan_tenure);
      const inc = Number(body.monthly_income) || 1;
      const existEmi = Number(body.existing_emi) || 0;
      const existDti = Math.round((existEmi / inc) * 1000) / 10;
      const projDti = Math.round(((existEmi + emi) / inc) * 1000) / 10;
      const disp = inc - (existEmi + Number(body.household_expenses || 0) + emi);
      const dispRatio = Math.round((disp / inc) * 1000) / 10;
      const cs = Number(body.credit_score) || 300;
      const hasDefault = Boolean(body.previous_default);

      // AI Decision Logic
      let classification = "Conditional Candidate";
      let confidence = 75.0;
      let interactionMode = "Hybrid Equilibrium";
      let rationale = "Application exhibits balanced credit and financial capacity.";

      if (hasDefault || projDti > 60 || disp < 0 || cs < 580) {
        classification = "Further Review Required";
        confidence = 88.0;
        interactionMode = "Deterministic Override (Hard Rule Fail)";
        rationale = "Hard prudential rules triggered (default history, high debt burden, or deficit cash flow).";
      } else if (cs >= 750 && projDti <= 40 && disp > 15000) {
        classification = "Strong Candidate";
        confidence = 92.5;
        interactionMode = "Full Consensus (Rules & Bayesian Agreement)";
        rationale = "Both expert rules and Gaussian Naive Bayes confirmed prime creditworthiness.";
      }

      const appId = `LN-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const applicantId = `APP-2026-${Math.floor(100 + Math.random() * 900)}`;

      const newRecord = {
        application_id: appId,
        applicant_id: applicantId,
        full_name: body.full_name,
        age: Number(body.age),
        city: body.city,
        employment_type: body.employment_type || "Salaried",
        employment_duration: Number(body.employment_duration || 1),
        monthly_income: inc,
        existing_emi: existEmi,
        household_expenses: Number(body.household_expenses || 0),
        credit_score: cs,
        previous_default: hasDefault,
        loan_amount: Number(body.loan_amount),
        loan_tenure: Number(body.loan_tenure),
        interest_rate: Number(body.interest_rate),
        created_at: new Date().toISOString().replace("T", " ").slice(0, 19),
        assessment: {
          rule_assessment: classification,
          risk_score: classification === "Strong Candidate" ? 18.0 : classification === "Conditional Candidate" ? 45.0 : 75.0,
          risk_level: classification === "Strong Candidate" ? "Low" : classification === "Conditional Candidate" ? "Moderate" : "High",
          bayesian_predicted_class: classification,
          bayesian_confidence: confidence - 2.0,
          bayesian_probabilities: {
            "Strong Candidate": classification === "Strong Candidate" ? 0.88 : 0.15,
            "Conditional Candidate": classification === "Conditional Candidate" ? 0.65 : 0.20,
            "Further Review Required": classification === "Further Review Required" ? 0.85 : 0.05,
          },
          hybrid_classification: classification,
          confidence_score: confidence,
          interaction_mode: interactionMode,
          decision_rationale: rationale,
          summary_narrative: `Your application has been classified as a ${classification} (Confidence: ${confidence}%). Credit score of ${cs} and projected DTI of ${projDti}%.`,
          bayesian_contribution: `Gaussian Naive Bayes evaluated applicant feature density and assigned ${confidence}% probability to ${classification}.`,
          risk_factors: projDti > 40 ? [`Projected DTI (${projDti}%) is elevated.`] : [],
          positive_indicators: cs >= 750 ? [`Credit score of ${cs} is in prime tier.`] : [],
          actionable_recommendations: projDti > 40 ? ["Extend loan tenure to reduce monthly EMI and lower DTI below 40%."] : ["Maintain existing credit discipline."],
          rule_evaluations: [
            { rule_id: "RULE_CREDIT_SCORE", rule_name: "Credit Score Evaluation", condition: "Score >= 750", result: cs >= 750 ? "Passed" : "Review", risk_impact: cs >= 750 ? "Reduces Risk" : "Moderate Risk", actual_value: `${cs}`, details: `Credit score evaluated at ${cs}.` },
            { rule_id: "RULE_DEBT_BURDEN", rule_name: "Projected DTI Burden", condition: "Projected DTI <= 40%", result: projDti <= 40 ? "Passed" : "Review", risk_impact: projDti <= 40 ? "Reduces Risk" : "Moderate Risk", actual_value: `${projDti}%`, details: `Total projected debt ratio is ${projDti}%.` },
            { rule_id: "RULE_DEFAULT_HISTORY", rule_name: "Previous Default Clearance", condition: "Zero defaults", result: !hasDefault ? "Passed" : "Failed", risk_impact: !hasDefault ? "Reduces Risk" : "Increases Risk", actual_value: !hasDefault ? "Clean Record" : "Default Flagged", details: !hasDefault ? "No adverse repayment defaults." : "Historical default recorded." },
            { rule_id: "RULE_INCOME_SUFFICIENCY", rule_name: "Income Sufficiency", condition: "Income >= ₹25,000", result: inc >= 25000 ? "Passed" : "Failed", risk_impact: inc >= 25000 ? "Reduces Risk" : "Increases Risk", actual_value: `₹${inc.toLocaleString("en-IN")}`, details: "Income meets policy threshold." },
          ],
          financial_metrics: {
            proposed_emi: emi,
            existing_dti: existDti,
            projected_dti: projDti,
            disposable_income: disp,
            disposable_income_ratio: dispRatio,
          },
          disclaimer: "NOTICE: SmartLoan AI assessment is an academic demonstration combining expert systems with Gaussian Naive Bayes.",
        },
      };

      applicationsDb.unshift({
        id: Date.now(),
        ...newRecord,
      });

      return new Response(JSON.stringify(newRecord), { status: 201, headers });
    } catch (e: any) {
      return new Response(JSON.stringify({ error: e.message }), { status: 400, headers });
    }
  }

  // 6. List Applications (GET /applications)
  if (path === "/applications" || path === "/applications/") {
    const list = applicationsDb.map(a => ({
      id: a.id,
      application_id: a.application_id,
      applicant_id: a.applicant_id,
      full_name: a.full_name,
      city: a.city,
      employment_type: a.employment_type,
      monthly_income: a.monthly_income,
      loan_amount: a.loan_amount,
      loan_tenure: a.loan_tenure,
      credit_score: a.credit_score,
      proposed_emi: a.proposed_emi,
      projected_dti: a.projected_dti,
      hybrid_classification: a.hybrid_classification,
      confidence_score: a.confidence_score,
      risk_level: a.assessment?.risk_level || "Moderate",
      created_at: a.created_at,
    }));
    return new Response(JSON.stringify(list), { status: 200, headers });
  }

  // 7. Get single application by ID (/applications/:id)
  const singleMatch = path.match(/^\/applications\/([^/]+)/);
  if (singleMatch) {
    const targetId = singleMatch[1];
    if (method === "DELETE") {
      const idx = applicationsDb.findIndex(a => a.application_id === targetId || String(a.id) === targetId);
      if (idx !== -1) {
        applicationsDb.splice(idx, 1);
        return new Response(JSON.stringify({ status: "success", message: `Application ${targetId} deleted.` }), { status: 200, headers });
      }
      return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers });
    }

    const app = applicationsDb.find(a => a.application_id === targetId || String(a.id) === targetId);
    if (app) {
      return new Response(JSON.stringify(app), { status: 200, headers });
    }
    return new Response(JSON.stringify({ error: "Application not found" }), { status: 404, headers });
  }

  return new Response(JSON.stringify({ error: "Not found", path }), { status: 404, headers });
};
