import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { EligibilityBadge } from '../components/EligibilityBadge';
import { api } from '../services/api';
import { ApplicationDetail } from '../types';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  BrainCircuit,
  Lightbulb,
  TrendingUp,
  TrendingDown,
  ArrowLeft,
  FileCheck2,
  ShieldAlert,
  Info,
} from 'lucide-react';

export const ExplainableAIPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();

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
          <p className="text-sm font-semibold text-slate-600">Generating Explainable AI Audit Trail...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !application) {
    return (
      <DashboardLayout>
        <div className="max-w-xl mx-auto p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-4 my-12">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Report Unavailable</h2>
          <p className="text-sm text-slate-500">{error || 'No assessment data available for explanation.'}</p>
          <Link
            to="/apply"
            className="inline-block px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
          >
            Submit an Application
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const { assessment } = application;

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Back navigation & Header */}
        <div>
          <Link
            to={`/assessment/${application.application_id}`}
            state={{ application }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Assessment Overview</span>
          </Link>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1">
                <Sparkles className="w-4 h-4" /> Transparent Credit Reasoning
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Explainable AI (XAI) Audit Package
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Multi-faceted explanation for {application.full_name} ({application.application_id})
              </p>
            </div>
            <EligibilityBadge classification={assessment.hybrid_classification} size="lg" />
          </div>
        </div>

        {/* Narrative Explanation Card */}
        <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-2xl p-6 sm:p-8 shadow-md space-y-4">
          <div className="flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-wider">
            <FileCheck2 className="w-4 h-4" />
            <span>Natural Language Underwriter Narrative</span>
          </div>
          <p className="text-base sm:text-lg text-blue-50 font-medium leading-relaxed">
            "{assessment.summary_narrative}"
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-blue-200/80 border-t border-blue-800/60">
            <span>
              Decision Mode: <strong className="text-white">{assessment.interaction_mode}</strong>
            </span>
            <span>•</span>
            <span>
              Confidence Index: <strong className="text-white">{assessment.confidence_score.toFixed(1)}%</strong>
            </span>
          </div>
        </div>

        {/* Two-Column Breakdown: Positive Drivers vs Risk Factors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Positive Financial Indicators */}
          <div className="bg-white rounded-2xl border border-emerald-200/70 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-base pb-3 border-b border-emerald-100">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <span>Positive Financial Strengths</span>
            </div>

            {assessment.positive_indicators && assessment.positive_indicators.length > 0 ? (
              <ul className="space-y-3">
                {assessment.positive_indicators.map((ind, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>{ind}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-400 italic">No significant positive factors identified.</p>
            )}
          </div>

          {/* Risk Factors */}
          <div className="bg-white rounded-2xl border border-rose-200/70 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-rose-800 font-bold text-base pb-3 border-b border-rose-100">
              <TrendingDown className="w-5 h-5 text-rose-600" />
              <span>Financial Risk Catalysts</span>
            </div>

            {assessment.risk_factors && assessment.risk_factors.length > 0 ? (
              <ul className="space-y-3">
                {assessment.risk_factors.map((rf, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                    <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                    <span>{rf}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-400 italic">No elevated risk factors detected in this profile.</p>
            )}
          </div>
        </div>

        {/* Bayesian Model Contribution */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <BrainCircuit className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">Bayesian Reasoning Contribution</h3>
              <p className="text-xs text-slate-500">How Gaussian Naive Bayes influenced the decision boundary</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100 text-xs text-indigo-950 leading-relaxed">
            {assessment.bayesian_contribution}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {Object.entries(assessment.bayesian_probabilities).map(([cls, prob]) => {
              const pct = (prob * 100).toFixed(1);
              return (
                <div key={cls} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="text-xs text-slate-500 font-medium">{cls}</div>
                  <div className="text-xl font-bold font-mono text-slate-900">{pct}%</div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${pct}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actionable Recommendations for Applicant */}
        <div className="bg-white rounded-2xl border border-amber-200/70 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-amber-100">
            <Lightbulb className="w-5 h-5 text-amber-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">Actionable Remediation Recommendations</h3>
              <p className="text-xs text-slate-500">Concrete steps to enhance future loan eligibility</p>
            </div>
          </div>

          {assessment.actionable_recommendations && assessment.actionable_recommendations.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {assessment.actionable_recommendations.map((rec, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/60 text-xs text-amber-950 flex items-start gap-2.5 leading-relaxed"
                >
                  <span className="w-5 h-5 rounded-full bg-amber-200/80 text-amber-800 flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Profile meets all prime underwriting criteria. Maintain existing financial discipline.
            </p>
          )}
        </div>

        {/* Educational Disclaimer */}
        <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-500 leading-relaxed flex items-start gap-2.5">
          <Info className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
          <span>{assessment.disclaimer}</span>
        </div>
      </div>
    </DashboardLayout>
  );
};
