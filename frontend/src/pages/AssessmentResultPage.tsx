import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { EligibilityBadge } from '../components/EligibilityBadge';
import { api } from '../services/api';
import { ApplicationDetail } from '../types';
import { formatINR, formatPercent } from '../utils/formatters';
import {
  ShieldCheck,
  BrainCircuit,
  ArrowRight,
  Printer,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  FileText,
  TrendingUp,
  CreditCard,
  Building2,
  Calendar,
  Layers,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';

export const AssessmentResultPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const [application, setApplication] = useState<ApplicationDetail | null>(
    location.state?.application || null
  );
  const [loading, setLoading] = useState<boolean>(!location.state?.application);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!application && id) {
      setLoading(true);
      api
        .getApplication(id)
        .then((data) => {
          setApplication(data);
          setError(null);
        })
        .catch((err) => {
          console.error(err);
          setError(`Unable to load application record "${id}".`);
        })
        .finally(() => setLoading(false));
    }
  }, [id, application]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-600">Retrieving AI Eligibility Assessment...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !application) {
    return (
      <DashboardLayout>
        <div className="max-w-xl mx-auto p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-4 my-12">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Application Not Found</h2>
          <p className="text-sm text-slate-500">{error || 'No assessment data available.'}</p>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              to="/apply"
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              Submit New Application
            </Link>
            <Link
              to="/history"
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200"
            >
              View Application History
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const { assessment } = application;
  const { financial_metrics } = assessment;

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Summary Banner */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                <span>Application ID:</span>
                <span className="font-mono text-slate-900 font-bold">{application.application_id}</span>
                <span className="text-slate-300">•</span>
                <span>Applicant: {application.full_name}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                AI Loan Eligibility Assessment Report
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Assessed on {application.created_at} • City: {application.city} • Occupation:{' '}
                {application.employment_type}
              </p>
            </div>

            <div className="flex flex-col items-start md:items-end gap-2">
              <span className="text-xs font-semibold text-slate-400 uppercase">Hybrid AI Decision</span>
              <EligibilityBadge classification={assessment.hybrid_classification} size="lg" />
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-xs text-slate-500 block mb-1">Proposed Monthly EMI</span>
              <span className="text-xl font-black text-slate-900 font-mono">
                {formatINR(financial_metrics.proposed_emi)}
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                Principal {formatINR(application.loan_amount)}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-xs text-slate-500 block mb-1">Total Projected DTI</span>
              <span
                className={`text-xl font-black font-mono ${
                  financial_metrics.projected_dti > 50
                    ? 'text-rose-600'
                    : financial_metrics.projected_dti > 40
                    ? 'text-amber-600'
                    : 'text-emerald-600'
                }`}
              >
                {formatPercent(financial_metrics.projected_dti)}
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                Existing debt: {formatPercent(financial_metrics.existing_dti)}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-xs text-slate-500 block mb-1">Disposable Surplus</span>
              <span
                className={`text-xl font-black font-mono ${
                  financial_metrics.disposable_income > 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {formatINR(financial_metrics.disposable_income)}
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                {formatPercent(financial_metrics.disposable_income_ratio)} of income
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-xs text-slate-500 block mb-1">Credit Profile</span>
              <span className="text-xl font-black text-slate-900 font-mono">
                {application.credit_score}
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                Defaults: {application.previous_default ? 'Recorded' : 'Clean Slate'}
              </span>
            </div>
          </div>
        </div>

        {/* Multi-Engine Decision Architecture Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Engine 1: Rule-Based Expert System */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">Rule Expert System</h3>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Inference Assessment:</span>
                <span className="font-semibold text-slate-800">{assessment.rule_assessment}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Risk Level:</span>
                <span className="font-semibold text-slate-800">{assessment.risk_level} Risk</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Composite Risk Score:</span>
                <span className="font-mono font-bold text-slate-900">{assessment.risk_score} / 100</span>
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-blue-50/60 text-[11px] text-blue-900 leading-relaxed">
              Deterministic evaluation against bank knowledge-base rules.
            </div>
          </div>

          {/* Engine 2: Gaussian Naive Bayes */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <BrainCircuit className="w-5 h-5 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">Gaussian Naive Bayes</h3>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Predicted Class:</span>
                <span className="font-semibold text-slate-800">{assessment.bayesian_predicted_class}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Class Confidence:</span>
                <span className="font-bold text-indigo-600">{assessment.bayesian_confidence.toFixed(1)}%</span>
              </div>
              <div className="space-y-1 pt-1">
                <div className="text-[10px] text-slate-400">Class Probabilities:</div>
                {Object.entries(assessment.bayesian_probabilities).map(([cls, prob]) => (
                  <div key={cls} className="flex justify-between text-[11px]">
                    <span className="text-slate-600 truncate max-w-[140px]">{cls}</span>
                    <span className="font-mono font-semibold">{(prob * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Engine 3: Hybrid AI Arbitration */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">Hybrid AI Arbitration</h3>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Interaction Mode:</span>
                <span className="font-semibold text-emerald-700">{assessment.interaction_mode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Confidence Score:</span>
                <span className="font-mono font-bold text-slate-900">{assessment.confidence_score.toFixed(1)}%</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed border-t border-slate-100 pt-2">
              {assessment.decision_rationale}
            </p>
          </div>
        </div>

        {/* Rule Evaluation Detailed Audit Table */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Expert System Rule Evaluation</h3>
              <p className="text-xs text-slate-500">Dynamic evaluation of all active knowledge base policies</p>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Passed: {assessment.rule_evaluations.filter((r) => r.result === 'Passed').length} /{' '}
              {assessment.rule_evaluations.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Rule Name</th>
                  <th className="py-3 px-4">Policy Condition</th>
                  <th className="py-3 px-4">Applicant Value</th>
                  <th className="py-3 px-4">Result</th>
                  <th className="py-3 px-4">Risk Impact</th>
                  <th className="py-3 px-4">Explanation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assessment.rule_evaluations.map((r, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                      {r.rule_name}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">{r.condition}</td>
                    <td className="py-3 px-4 font-mono text-slate-900 whitespace-nowrap">{r.actual_value}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold text-[11px] ${
                          r.result === 'Passed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : r.result === 'Review'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {r.result === 'Passed' && <CheckCircle2 className="w-3 h-3" />}
                        {r.result === 'Review' && <AlertTriangle className="w-3 h-3" />}
                        {r.result === 'Failed' && <AlertCircle className="w-3 h-3" />}
                        <span>{r.result}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`text-[11px] font-medium ${
                          r.risk_impact === 'Reduces Risk'
                            ? 'text-emerald-600'
                            : r.risk_impact === 'Increases Risk'
                            ? 'text-rose-600'
                            : 'text-amber-600'
                        }`}
                      >
                        {r.risk_impact}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 min-w-[240px] leading-relaxed">{r.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white rounded-2xl border border-slate-200">
          <div className="flex flex-wrap gap-3">
            <Link
              to={`/explain/${application.application_id}`}
              state={{ application }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-500/20 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>View Explainable AI Audit</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print Assessment</span>
            </button>
          </div>

          <Link
            to="/apply"
            className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 font-semibold"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Submit Another Application</span>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
};
