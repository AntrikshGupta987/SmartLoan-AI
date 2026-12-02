# SmartLoan AI – Smart Loan Eligibility Expert System

**SmartLoan AI** is an academic and enterprise-grade full-stack artificial intelligence web application. It combines a **Rule-Based Expert System (Inference Engine)**, a **Machine Learning Classifier (Gaussian Naive Bayes)**, and **Explainable AI (XAI)** to evaluate loan applicants transparently, rigorously, and objectively.

---

## 1. Project Overview & Architectural Design

SmartLoan AI addresses the black-box limitations of traditional credit scoring by utilizing a **Hybrid AI Decision Architecture**:

```
[ Applicant Input Profile ]
            │
            ▼
[ Financial Feature Engineering ] ──> (EMI, DTI, Disposable Income, Leverage)
            │
      ┌─────┴─────────────────────────┐
      ▼                               ▼
[ Rule-Based Expert System ]   [ Gaussian Naive Bayes (ML) ]
(7 Knowledge Base Policies)     (Trained on 6,000+ Profiles)
      │                               │
      └─────┬─────────────────────────┘
            ▼
[ Hybrid AI Decision Engine ] ──> (Arbitration, Tie-Breaking, Override Logic)
            │
            ▼
[ Explainable AI (XAI) Package ]
  ├── Rule Pass/Fail/Review Audit
  ├── Positive Factors & Risk Drivers
  ├── Bayesian Multivariate Posterior Analysis
  └── Actionable Borrower Remediation Steps
            │
            ▼
[ SQLite Persistence & Analytics Dashboard ]
```

### Key AI Algorithms & Components:
1. **Financial Mathematics Engine (`backend/ai/financial_calculations.py`)**:
   - Exact monthly EMI calculation using the standard amortization formula:
     $$\text{EMI} = \frac{P \cdot r \cdot (1+r)^n}{(1+r)^n - 1}$$
   - Existing Debt-to-Income (DTI) ratio
   - Total Projected DTI ratio including proposed loan obligations
   - Net post-EMI household disposable income surplus
2. **Rule-Based Expert System (`backend/ai/knowledge_base.py`, `rule_engine.py`, `inference_engine.py`)**:
   - Dynamic, configurable IF-THEN rules evaluating credit bureau scores, employment tenure, debt burden caps, income sufficiency, and past default clearance.
   - Outputs: `Strong Candidate`, `Conditional Candidate`, or `Further Review Required` with composite 0-100 Risk Score.
3. **Bayesian Probabilistic Model (`backend/ai/bayesian_model.py`)**:
   - Scikit-learn `GaussianNB` trained on 6,000+ realistic synthetic loan profiles.
   - Calculates posterior class probabilities $P(\text{Class} \mid \text{Applicant})$ and feature deviation Z-scores.
4. **Hybrid Decision Engine (`backend/ai/hybrid_engine.py`)**:
   - Deterministic override logic: Regulatory hard-limits (e.g. past default, severe debt burden $>60\%$) take absolute precedence.
   - Bayesian uplift & arbitration: In borderline/conditional rule tiers, Bayesian probabilities resolve ambiguity.
5. **Explainable AI Audit Engine (`backend/ai/explainable_ai.py`)**:
   - Produces human-readable narratives, positive strengths, risk catalysts, and personalized improvement advice.

---

## 2. Technology Stack

- **Frontend**:
  - React 18, TypeScript, Vite
  - Tailwind CSS (Fintech design theme)
  - Lucide React (Fintech iconography)
  - Recharts (Interactive SVG visualizations)
  - React Router DOM (Single-page app routing)
  - Axios (HTTP client)
- **Backend**:
  - Python 3.12+
  - FastAPI (High-performance async REST framework)
  - Uvicorn (ASGI web server)
  - Pydantic v2 (Schema validation & serialization)
  - SQLAlchemy 2.0 (ORM)
  - SQLite (Persistent relational database)
- **Machine Learning & Data Science**:
  - Scikit-learn (Gaussian Naive Bayes classifier)
  - Pandas & NumPy (Synthetic generation & statistical transformations)
  - Joblib (Model serialization and persistence)
- **Testing**:
  - Pytest (13 unit and integration tests across rules, model, and API)

---

## 3. Project Directory Structure

```
SmartLoan-AI/
├── index.html                      # Root frontend HTML entry point
├── vite.config.ts                  # Root Vite configuration with /api proxy
├── package.json                    # Root npm dependencies and build scripts
├── tsconfig.json                   # TypeScript configuration
├── tailwind.config.js              # Tailwind styling configuration
├── postcss.config.js               # PostCSS configuration
├── pytest.ini                      # Pytest runner configuration
├── README.md                       # Comprehensive system documentation
├── .env                            # Active environment configuration
├── .env.example                    # Environment template
├── .gitignore                      # Git exclusion rules
│
├── frontend/                       # React TypeScript Single Page Application
│   ├── index.html                  # Secondary frontend entry
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   │
│   └── src/
│       ├── main.tsx                # Application mounting
│       ├── App.tsx                 # Route declarations (7 pages)
│       ├── index.css               # Global Tailwind stylesheet
│       │
│       ├── components/
│       │   ├── Navbar.tsx          # Top navigation bar
│       │   ├── Footer.tsx          # Academic & legal footer
│       │   ├── Sidebar.tsx         # Dashboard navigation sidebar
│       │   ├── EligibilityBadge.tsx# Status badges (Strong/Conditional/Review)
│       │   └── MetricCard.tsx      # KPI stat cards
│       │
│       ├── layouts/
│       │   └── DashboardLayout.tsx # Main dashboard layout shell
│       │
│       ├── pages/
│       │   ├── LandingPage.tsx     # Page 1: Hero & feature highlights
│       │   ├── ApplicationFormPage.tsx # Page 2: Multi-step intake form
│       │   ├── AssessmentResultPage.tsx # Page 3: Decision & rule table
│       │   ├── ExplainableAIPage.tsx # Page 4: XAI narrative & advice
│       │   ├── AnalyticsPage.tsx   # Page 5: Portfolio analytics charts
│       │   ├── BayesianAnalysisPage.tsx # Page 6: Model metrics & confusion matrix
│       │   └── ApplicationHistoryPage.tsx # Page 7: Search, delete, & CSV export
│       │
│       ├── services/
│       │   └── api.ts              # Axios REST API client
│       ├── types/
│       │   └── index.ts            # TypeScript data interfaces
│       └── utils/
│           └── formatters.ts       # Currency (INR) and percentage formatters
│
├── backend/                        # FastAPI Python REST Application
│   ├── main.py                     # App entry point, CORS, and demo seed
│   ├── config.py                   # Environment & policy threshold settings
│   ├── database.py                 # SQLAlchemy connection & session manager
│   ├── models.py                   # Relational ORM models (5 tables)
│   ├── schemas.py                  # Pydantic validation schemas
│   ├── requirements.txt            # Python dependencies
│   │
│   ├── api/
│   │   ├── applications.py         # Application intake & assessment endpoints
│   │   ├── analytics.py            # SQLite portfolio analytics aggregation
│   │   └── model.py                # GaussianNB metrics & retrain endpoint
│   │
│   ├── ai/
│   │   ├── financial_calculations.py # EMI, DTI, and surplus math
│   │   ├── knowledge_base.py       # Configurable IF-THEN rules
│   │   ├── rule_engine.py          # Rule condition evaluation
│   │   ├── inference_engine.py     # Rule-based decision & risk index
│   │   ├── bayesian_model.py       # Synthetic data, GaussianNB training, & Joblib
│   │   ├── hybrid_engine.py        # Decision arbitration & override
│   │   └── explainable_ai.py       # XAI narrative, drivers, & recommendations
│   │
│   ├── dataset/
│   │   └── synthetic_loan_data.csv # Generated dataset (6,000 records)
│   ├── trained_models/
│   │   └── gaussian_nb_model.joblib # Serialized model & metadata
│   │
│   └── tests/
│       ├── test_rules.py           # Financial formulas & rule unit tests
│       ├── test_model.py           # Synthetic dataset & Bayesian tests
│       └── test_api.py             # Route handlers & lifecycle integration tests
│
└── database/
    └── smartloan.db                # SQLite database (persisted records)
```

---

## 4. Setup & Installation Guide (Windows)

### Step 1: Clone or Navigate to the Workspace
```powershell
cd C:\Users\ANTRIKSH\.gemini\antigravity\scratch\SmartLoan-AI
```

### Step 2: Set up Python Backend Virtual Environment
```powershell
python -m venv venv
venv\Scripts\activate
pip install -r backend/requirements.txt
```

### Step 3: Configure Environment Variables
Copy `.env.example` to `.env` (already created with default settings):
```ini
API_HOST=127.0.0.1
API_PORT=8000
FRONTEND_URL=http://localhost:5173
DATABASE_URL=sqlite:///./database/smartloan.db
MODEL_PATH=backend/trained_models/gaussian_nb_model.joblib
DATASET_PATH=backend/dataset/synthetic_loan_data.csv
CREDIT_SCORE_THRESHOLD=750
CREDIT_SCORE_BORDERLINE=650
MIN_EMPLOYMENT_DURATION=2.0
MAX_DEBT_TO_INCOME_RATIO=40.0
MAX_PROJECTED_DTI_RATIO=50.0
MIN_MONTHLY_INCOME=25000.0
MIN_DISPOSABLE_INCOME_RATIO=20.0
```

### Step 4: Install Frontend Dependencies
```powershell
npm install
```

---

## 5. Running the Application

### Option A: Run Backend Server
In the first terminal window:
```powershell
cd C:\Users\ANTRIKSH\.gemini\antigravity\scratch\SmartLoan-AI
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```
- API Base URL: `http://127.0.0.1:8000`
- Interactive Swagger Docs: `http://127.0.0.1:8000/docs`

### Option B: Run Frontend Development Server
In a second terminal window:
```powershell
cd C:\Users\ANTRIKSH\.gemini\antigravity\scratch\SmartLoan-AI
npm run dev
```
- Open your browser at: `http://localhost:5173`

### Option C: Build Frontend for Production
To bundle the frontend assets:
```powershell
npm run build
```
The optimized production bundle will be generated into the `dist/` directory and can be served via `npm run preview`.

---

## 6. Running the Automated Test Suite

SmartLoan AI includes 13 automated unit and integration tests covering financial calculations, knowledge-base rules, synthetic dataset generation, Bayesian model evaluation, and API routes.

Run the test suite with:
```powershell
python -m pytest -p no:anyio backend/tests -v
```

Expected output:
```
backend/tests/test_api.py::test_health_endpoint PASSED
backend/tests/test_api.py::test_model_metrics_endpoint PASSED
backend/tests/test_api.py::test_predict_endpoint PASSED
backend/tests/test_api.py::test_application_lifecycle PASSED
backend/tests/test_model.py::test_synthetic_data_generation PASSED
backend/tests/test_model.py::test_bayesian_model_training_and_metrics PASSED
backend/tests/test_model.py::test_bayesian_prediction PASSED
backend/tests/test_model.py::test_hybrid_engine_deterministic_override PASSED
backend/tests/test_rules.py::test_emi_calculation PASSED
backend/tests/test_rules.py::test_dti_calculations PASSED
backend/tests/test_rules.py::test_disposable_income PASSED
backend/tests/test_rules.py::test_rule_evaluations PASSED
backend/tests/test_rules.py::test_inference_engine_strong_applicant PASSED
======================= 13 passed in ~2.5s =======================
```

---

## 7. REST API Documentation

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health status and database connectivity |
| `POST` | `/api/applications` | Submit new application, run AI pipeline, save to SQLite |
| `GET` | `/api/applications` | List stored applications with search, classification & employment filters |
| `GET` | `/api/applications/{id}` | Retrieve individual application details and full assessment report |
| `DELETE` | `/api/applications/{id}` | Delete application record from database |
| `POST` | `/api/predict` | Run on-the-fly AI assessment without saving to database |
| `GET` | `/api/dashboard/analytics` | Aggregate statistical indicators for portfolio dashboard |
| `GET` | `/api/model/metrics` | Retrieve Gaussian Naive Bayes accuracy, confusion matrix, & metadata |
| `POST` | `/api/model/train` | Retrain Gaussian Naive Bayes on a fresh synthetic dataset |

---

## 8. Academic Demonstration Walkthrough

When presenting to faculty or evaluators, follow this workflow:

1. **Landing Page (`/`)**: Walk through the 4 core pillars and the 5-stage AI pipeline.
2. **Apply Now (`/apply`)**: Enter an applicant profile. Notice the real-time client-side preview computing EMI and projected DTI as numbers change.
3. **Assessment Results (`/assessment/:id`)**: Review the multi-engine output. Compare the deterministic Rule Assessment with the Gaussian Naive Bayes class probabilities and inspect the 7 evaluated knowledge base rules.
4. **Explainable AI (`/explain/:id`)**: Inspect the natural language underwriter narrative, risk catalysts, positive strengths, and actionable remediation recommendations.
5. **Dashboard (`/analytics`)**: Demonstrate live Recharts charts generated from stored SQLite records (Classification pie chart, Credit score bands, Income vs Loan scatter plot, and Risk frequency bars).
6. **Bayesian Model (`/bayesian`)**: Inspect the $3 \times 3$ Confusion Matrix, precision/recall/F1 metrics, and click **"Retrain GaussianNB Model"** to demonstrate live synthetic data generation and retraining.
7. **Application History (`/history`)**: Filter by status, search by name, and click **"Export CSV"** to demonstrate database export capability.
