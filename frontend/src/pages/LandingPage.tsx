import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import {
  ShieldCheck,
  BrainCircuit,
  BarChart3,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Cpu,
  Database,
  Lock,
  Layers,
  Sparkles,
  ChevronRight,
  UserCheck,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const features = [
    {
      title: 'Intelligent Rule-Based Assessment',
      description: 'Dynamic knowledge base evaluating credit score, employment stability, debt-to-income limits, and cash flow liquidity.',
      icon: ShieldCheck,
      color: 'from-blue-600 to-indigo-600',
    },
    {
      title: 'Bayesian Probability Analysis',
      description: 'Gaussian Naive Bayes trained on 6,000+ synthetic loan applicant records estimating empirical repayment likelihood.',
      icon: BrainCircuit,
      color: 'from-indigo-600 to-violet-600',
    },
    {
      title: 'Explainable AI (XAI) Decisions',
      description: 'Complete auditability highlighting passed/failed conditions, positive factors, risk catalysts, and actionable remediation steps.',
      icon: Sparkles,
      color: 'from-emerald-600 to-teal-600',
    },
    {
      title: 'Comprehensive Risk Analysis',
      description: 'Deep financial metrics: projected EMI amortization, debt leverage ratios, and post-expense disposable surplus.',
      icon: BarChart3,
      color: 'from-amber-600 to-orange-600',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Enter Applicant Information',
      desc: 'Provide verified personal, income, existing debt obligations, and loan request parameters.',
    },
    {
      step: '02',
      title: 'Financial Feature Engineering',
      desc: 'Backend computes exact monthly EMI, total projected DTI, and net disposable surplus.',
    },
    {
      step: '03',
      title: 'Rule Engine Evaluation',
      desc: 'Inference engine evaluates knowledge base rules classifying low, moderate, or high risk.',
    },
    {
      step: '04',
      title: 'Bayesian Inference Arbitration',
      desc: 'Gaussian Naive Bayes evaluates statistical class probabilities for borderline decisions.',
    },
    {
      step: '05',
      title: 'Hybrid Assessment & Explanation',
      desc: 'Instant decision generated with full XAI audit trail, risk drivers, and advice.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-slate-200/80 bg-gradient-to-b from-white via-blue-50/20 to-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Heading and CTAs */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-100/70 border border-blue-200 text-blue-800 text-xs font-semibold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Next-Gen Academic AI Expert System</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                Make Smarter Loan Decisions with{' '}
                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-800 bg-clip-text text-transparent">
                  Hybrid AI
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-slate-600 max-w-2xl font-normal leading-relaxed">
                An intelligent loan eligibility assessment platform combining expert systems, machine learning,
                Bayesian reasoning, and explainable AI to evaluate financial profiles.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2">
                <Link
                  to="/apply"
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35 transition-all transform hover:-translate-y-0.5"
                >
                  <span>Check Loan Eligibility</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/analytics"
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-semibold text-base border border-slate-300 shadow-xs hover:shadow-md transition-all"
                >
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  <span>Explore Dashboard</span>
                </Link>
              </div>

              {/* Badges */}
              <div className="pt-6 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs font-medium text-slate-500">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Real Scikit-learn GaussianNB</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Dynamic Inference Engine</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>100% Explainable Audit Trail</span>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Visual Graphic */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Decorative glow */}
                <div className="absolute -inset-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur-xl opacity-20 transform rotate-1"></div>

                <div className="relative bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xl space-y-5">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                        AI
                      </div>
                      <div>
                        <div className="text-xs text-slate-400 font-medium">Application Evaluation</div>
                        <div className="text-sm font-bold text-slate-900">LN-2026-DEMO001</div>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Strong Candidate
                    </span>
                  </div>

                  {/* Financial Solvency Overview */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-slate-400 block mb-0.5">Projected DTI</span>
                      <span className="text-base font-bold text-slate-900">28.4%</span>
                      <span className="text-[10px] text-emerald-600 block mt-0.5">Below 40% Safe Limit</span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                      <span className="text-slate-400 block mb-0.5">Credit Bureau Score</span>
                      <span className="text-base font-bold text-slate-900">810</span>
                      <span className="text-[10px] text-emerald-600 block mt-0.5">Prime Rating Tier</span>
                    </div>
                  </div>

                  {/* Bayesian Probability meter */}
                  <div className="p-3.5 rounded-lg bg-blue-50/60 border border-blue-100/80 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-blue-900 flex items-center gap-1.5">
                        <BrainCircuit className="w-3.5 h-3.5 text-blue-600" />
                        Bayesian Confidence
                      </span>
                      <span className="font-bold text-blue-700">92.4%</span>
                    </div>
                    <div className="w-full bg-blue-200/60 rounded-full h-2 overflow-hidden">
                      <div className="bg-blue-600 h-2 rounded-full w-[92%] transition-all"></div>
                    </div>
                  </div>

                  {/* Rule Table Snapshot */}
                  <div className="space-y-2 pt-1">
                    <div className="text-[11px] font-semibold text-slate-500 uppercase">Knowledge Base Checks</div>
                    <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100">
                      <span className="text-slate-600">Credit Score &gt;= 750</span>
                      <span className="text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Passed (810)
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100">
                      <span className="text-slate-600">No Past Defaults</span>
                      <span className="text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Passed (Clean)
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs py-1">
                      <span className="text-slate-600">Employment &gt;= 2 Years</span>
                      <span className="text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Passed (5.5 Yrs)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-16 sm:py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600">Core Capabilities</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Four Pillars of Explainable Loan Assessment
            </h3>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Designed according to modern academic artificial intelligence principles, combining symbolic
              expert systems with probabilistic Bayesian inference.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-lg hover:border-blue-200 transition-all group"
                >
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${f.color} flex items-center justify-center text-white shadow-md shadow-blue-500/10 mb-5 group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-900 mb-2">{f.title}</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">{f.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600">Pipeline Architecture</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              How SmartLoan AI Evaluates Applications
            </h3>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Transparent multi-stage workflow from data ingestion to explainable loan decision.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {steps.map((st, i) => (
              <div key={i} className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs relative">
                <span className="text-2xl font-black text-blue-600/30 font-mono block mb-2">{st.step}</span>
                <h4 className="text-sm font-bold text-slate-900 mb-1.5">{st.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack Highlights */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h3 className="text-2xl font-bold text-slate-900">Engineered with Production-Grade Technology</h3>
            <p className="text-slate-500 text-sm mt-1">Robust, type-safe full-stack AI implementation</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-4 text-center">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-bold text-slate-900 block text-sm">React + Vite</span>
              <span className="text-xs text-slate-500">Frontend UI</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-bold text-slate-900 block text-sm">FastAPI</span>
              <span className="text-xs text-slate-500">Python REST API</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-bold text-slate-900 block text-sm">Scikit-learn</span>
              <span className="text-xs text-slate-500">Gaussian Naive Bayes</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-bold text-slate-900 block text-sm">SQLite + ORM</span>
              <span className="text-xs text-slate-500">Persistence</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-bold text-slate-900 block text-sm">Tailwind CSS</span>
              <span className="text-xs text-slate-500">Fintech Styling</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-bold text-slate-900 block text-sm">Recharts</span>
              <span className="text-xs text-slate-500">Live Analytics</span>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h3 className="text-3xl font-extrabold tracking-tight">Ready to evaluate a loan profile?</h3>
          <p className="text-blue-100 max-w-xl mx-auto text-sm sm:text-base">
            Submit a real-time applicant application or inspect stored credit analytics in the dashboard.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              to="/apply"
              className="px-6 py-3 rounded-xl bg-white text-blue-700 hover:bg-blue-50 font-semibold text-sm shadow-lg transition-all"
            >
              Start Application
            </Link>
            <Link
              to="/analytics"
              className="px-6 py-3 rounded-xl bg-blue-800 hover:bg-blue-900 text-white border border-blue-500/50 font-semibold text-sm transition-all"
            >
              View Dashboard
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
