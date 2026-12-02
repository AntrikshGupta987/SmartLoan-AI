import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { MetricCard } from '../components/MetricCard';
import { api } from '../services/api';
import { ModelMetrics } from '../types';
import {
  BrainCircuit,
  Database,
  Cpu,
  Layers,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Table,
  Info,
  Sliders,
  TrendingUp,
} from 'lucide-react';

export const BayesianAnalysisPage: React.FC = () => {
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [retraining, setRetraining] = useState<boolean>(false);
  const [retrainSuccess, setRetrainSuccess] = useState<string | null>(null);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const data = await api.getModelMetrics();
      setMetrics(data);
    } catch (err) {
      console.error('Failed to load model metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const handleRetrain = async () => {
    setRetraining(true);
    setRetrainSuccess(null);
    try {
      const updated = await api.retrainModel();
      setMetrics(updated);
      setRetrainSuccess(`Model retrained successfully on ${updated.dataset_size.toLocaleString()} synthetic records!`);
    } catch (err) {
      console.error('Retrain failed:', err);
    } finally {
      setRetraining(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">
              <BrainCircuit className="w-4 h-4" /> Machine Learning Engine
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Gaussian Naive Bayes Performance Hub
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Supervised probabilistic classification with Gaussian density estimation.
            </p>
          </div>

          <button
            onClick={handleRetrain}
            disabled={retraining || loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-500/20 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${retraining ? 'animate-spin' : ''}`} />
            <span>{retraining ? 'Synthesizing & Retraining...' : 'Retrain GaussianNB Model'}</span>
          </button>
        </div>

        {retrainSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{retrainSuccess}</span>
          </div>
        )}

        {/* Model Metrics KPIs */}
        {metrics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Model Accuracy"
              value={`${(metrics.accuracy * 100).toFixed(1)}%`}
              subtitle="Test Split (20%)"
              icon={CheckCircle2}
              color="emerald"
            />
            <MetricCard
              title="Weighted Precision"
              value={`${(metrics.precision * 100).toFixed(1)}%`}
              subtitle="Multivariate Class Average"
              icon={Layers}
              color="blue"
            />
            <MetricCard
              title="Weighted Recall"
              value={`${(metrics.recall * 100).toFixed(1)}%`}
              subtitle="Sensitivity Rate"
              icon={TrendingUp}
              color="indigo"
            />
            <MetricCard
              title="Weighted F1-Score"
              value={`${(metrics.f1_score * 100).toFixed(1)}%`}
              subtitle="Harmonic Precision-Recall"
              icon={Cpu}
              color="amber"
            />
          </div>
        )}

        {/* Training Meta Bar */}
        {metrics && (
          <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-400 font-semibold uppercase block">Algorithm</span>
              <span className="font-bold text-slate-800 text-sm mt-0.5 block">{metrics.model_name}</span>
            </div>
            <div>
              <span className="text-slate-400 font-semibold uppercase block">Dataset Size</span>
              <span className="font-bold text-slate-800 text-sm font-mono mt-0.5 block">
                {metrics.dataset_size.toLocaleString()} Records
              </span>
            </div>
            <div>
              <span className="text-slate-400 font-semibold uppercase block">Train / Test Split</span>
              <span className="font-bold text-slate-800 text-sm font-mono mt-0.5 block">
                {metrics.training_records.toLocaleString()} / {metrics.testing_records.toLocaleString()} (80/20)
              </span>
            </div>
            <div>
              <span className="text-slate-400 font-semibold uppercase block">Last Trained</span>
              <span className="font-semibold text-slate-700 text-xs mt-1 block">
                {metrics.last_trained_timestamp}
              </span>
            </div>
          </div>
        )}

        {/* Confusion Matrix & Class Breakdown */}
        {metrics && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Confusion Matrix Table */}
            <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <Table className="w-5 h-5 text-indigo-600" />
                <div>
                  <h3 className="text-base font-bold text-slate-900">Confusion Matrix</h3>
                  <p className="text-xs text-slate-500">Actual ground truth vs predicted class assignments</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-center text-xs">
                  <thead>
                    <tr>
                      <th className="p-2 text-left text-slate-400 uppercase font-semibold">Actual \ Predicted</th>
                      {metrics.classes.map((cls) => (
                        <th key={cls} className="p-2 font-bold text-slate-700 bg-slate-50 text-[11px]">
                          {cls}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {metrics.confusion_matrix.map((row, rowIdx) => (
                      <tr key={rowIdx}>
                        <td className="p-2 text-left font-bold text-slate-800 bg-slate-50 text-[11px]">
                          {metrics.classes[rowIdx]}
                        </td>
                        {row.map((cell, colIdx) => {
                          const isDiagonal = rowIdx === colIdx;
                          return (
                            <td
                              key={colIdx}
                              className={`p-3 font-mono font-bold text-sm ${
                                isDiagonal
                                  ? 'bg-indigo-50 text-indigo-700'
                                  : 'text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              {cell}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-slate-400 italic">
                Diagonal cells represent correctly classified test applicants.
              </p>
            </div>

            {/* Per-Class Evaluation Metrics */}
            <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <Sliders className="w-5 h-5 text-blue-600" />
                <div>
                  <h3 className="text-base font-bold text-slate-900">Per-Class Detailed Evaluation</h3>
                  <p className="text-xs text-slate-500">Precision, Recall, and F1-score across eligibility categories</p>
                </div>
              </div>

              <div className="space-y-3">
                {Object.entries(metrics.class_metrics).map(([cls, cm]) => (
                  <div key={cls} className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                    <span className="text-xs font-bold text-slate-900 block">{cls}</span>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Precision</span>
                        <span className="font-mono font-bold text-slate-800">
                          {(cm.precision * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Recall</span>
                        <span className="font-mono font-bold text-slate-800">
                          {(cm.recall * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">F1-Score</span>
                        <span className="font-mono font-bold text-indigo-600">
                          {(cm.f1_score * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Mathematical Principles Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Info className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900">Bayesian Reasoning Formulation</h3>
          </div>
          <div className="text-xs text-slate-600 leading-relaxed space-y-2">
            <p>
              Gaussian Naive Bayes applies Bayes' Theorem with continuous feature variables modeled under normal Gaussian distributions:
            </p>
            <div className="p-3 bg-slate-50 rounded-xl font-mono text-center text-xs text-slate-800 border border-slate-200">
              P(Class | Features) ∝ P(Class) × ∏ P(x_i | Class)
            </div>
            <p>
              Where each feature likelihood P(x_i | Class) is calculated using the Gaussian probability density function (PDF)
              parameterized by the mean μ and variance σ² estimated from training observations.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
