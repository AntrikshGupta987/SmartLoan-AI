import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { api } from '../services/api';
import { ApplicantInput } from '../types';
import { formatINR, formatPercent } from '../utils/formatters';
import {
  User,
  IndianRupee,
  Briefcase,
  Calculator,
  AlertCircle,
  RotateCcw,
  Send,
  Loader2,
  CheckCircle2,
  Sparkles,
  TrendingDown,
  Info,
} from 'lucide-react';

const INITIAL_FORM: ApplicantInput = {
  full_name: '',
  age: 28,
  city: '',
  employment_type: 'Salaried',
  employment_duration: 3.0,
  monthly_income: 80000,
  monthly_employment_income: 80000,
  existing_emi: 10000,
  household_expenses: 25000,
  credit_score: 750,
  previous_default: false,
  loan_amount: 1000000,
  loan_tenure: 5,
  interest_rate: 10.5,
};

export const ApplicationFormPage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ApplicantInput>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Client-side live financial calculation preview
  const liveCalculations = useMemo(() => {
    const P = Number(formData.loan_amount) || 0;
    const r = (Number(formData.interest_rate) || 0) / 100 / 12;
    const n = (Number(formData.loan_tenure) || 0) * 12;
    const income = Number(formData.monthly_income) || 0;
    const existing = Number(formData.existing_emi) || 0;
    const expenses = Number(formData.household_expenses) || 0;

    let emi = 0;
    if (P > 0 && n > 0) {
      if (r > 0) {
        const factor = Math.pow(1 + r, n);
        emi = (P * r * factor) / (factor - 1);
      } else {
        emi = P / n;
      }
    }
    emi = Math.round(emi);

    const existingDTI = income > 0 ? (existing / income) * 100 : 0;
    const projectedDTI = income > 0 ? ((existing + emi) / income) * 100 : 0;
    const disposable = income - (existing + expenses + emi);

    return {
      emi,
      existingDTI,
      projectedDTI,
      disposable,
    };
  }, [formData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else if (type === 'number') {
      setFormData((prev) => ({ ...prev, [name]: value === '' ? '' : Number(value) }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    if (formErrors[name]) {
      setFormErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.full_name.trim()) errors.full_name = 'Full name is required';
    if (!formData.city.trim()) errors.city = 'City is required';
    if (formData.age < 18 || formData.age > 100) errors.age = 'Age must be between 18 and 100';
    if (formData.monthly_income <= 0) errors.monthly_income = 'Monthly income must be greater than 0';
    if (formData.credit_score < 300 || formData.credit_score > 900) {
      errors.credit_score = 'Credit score must be between 300 and 900';
    }
    if (formData.loan_amount <= 0) errors.loan_amount = 'Loan amount must be greater than 0';
    if (formData.loan_tenure <= 0 || formData.loan_tenure > 35) {
      errors.loan_tenure = 'Loan tenure must be between 1 and 35 years';
    }
    if (formData.interest_rate <= 0 || formData.interest_rate > 50) {
      errors.interest_rate = 'Interest rate must be between 0.1% and 50%';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setFormErrors({});
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      setErrorMsg('Please correct the highlighted form errors before submitting.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const payload: ApplicantInput = {
        ...formData,
        monthly_employment_income: formData.monthly_employment_income || formData.monthly_income,
      };

      const result = await api.submitApplication(payload);
      // Navigate to assessment page with the created application id and state
      navigate(`/assessment/${result.application_id}`, { state: { application: result } });
    } catch (err: any) {
      console.error('Submission failed:', err);
      setErrorMsg(
        err.response?.data?.detail || 'An error occurred while evaluating your application. Please check backend status.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
              <Calculator className="w-4 h-4" /> Smart Loan Intake
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Applicant Loan Eligibility Form
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              All submissions are processed dynamically by our Rule Engine and Gaussian Naive Bayes model.
            </p>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-600">
            System ID: <span className="font-bold text-blue-600">INTAKE-2026</span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Form Fields */}
          <div className="lg:col-span-8 space-y-6">
            {/* Section 1: Personal Details */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Personal Information</h2>
                  <p className="text-xs text-slate-500">Legal applicant identification data</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Legal Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="e.g. Vikram Sharma"
                    className={`w-full px-3.5 py-2.5 rounded-xl border ${
                      formErrors.full_name ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300'
                    } focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition-all`}
                  />
                  {formErrors.full_name && (
                    <p className="text-xs text-rose-600 mt-1">{formErrors.full_name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Age (Years) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="age"
                    min="18"
                    max="100"
                    value={formData.age}
                    onChange={handleChange}
                    className={`w-full px-3.5 py-2.5 rounded-xl border ${
                      formErrors.age ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300'
                    } focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition-all`}
                  />
                  {formErrors.age && <p className="text-xs text-rose-600 mt-1">{formErrors.age}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    City of Residence <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g. Bengaluru, Pune, Mumbai"
                    className={`w-full px-3.5 py-2.5 rounded-xl border ${
                      formErrors.city ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300'
                    } focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition-all`}
                  />
                  {formErrors.city && <p className="text-xs text-rose-600 mt-1">{formErrors.city}</p>}
                </div>
              </div>
            </div>

            {/* Section 2: Financial Details */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <IndianRupee className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Financial Profile</h2>
                  <p className="text-xs text-slate-500">Monthly revenue, commitments, and credit history</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Gross Monthly Income (INR) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-slate-400 font-medium">₹</span>
                    <input
                      type="number"
                      name="monthly_income"
                      step="1000"
                      value={formData.monthly_income}
                      onChange={handleChange}
                      className={`w-full pl-8 pr-3.5 py-2.5 rounded-xl border ${
                        formErrors.monthly_income ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300'
                      } focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition-all`}
                    />
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Format: {formatINR(Number(formData.monthly_income) || 0)}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Existing Monthly EMI (INR)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-slate-400 font-medium">₹</span>
                    <input
                      type="number"
                      name="existing_emi"
                      step="500"
                      value={formData.existing_emi}
                      onChange={handleChange}
                      className="w-full pl-8 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition-all"
                    />
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Existing debt service: {formatINR(Number(formData.existing_emi) || 0)}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Monthly Household Expenses (INR)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-slate-400 font-medium">₹</span>
                    <input
                      type="number"
                      name="household_expenses"
                      step="500"
                      value={formData.household_expenses}
                      onChange={handleChange}
                      className="w-full pl-8 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition-all"
                    />
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Living costs: {formatINR(Number(formData.household_expenses) || 0)}
                  </span>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      Credit Score (300–900) <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-xs font-bold text-blue-600 font-mono">
                      {formData.credit_score}
                    </span>
                  </div>
                  <input
                    type="range"
                    name="credit_score"
                    min="300"
                    max="900"
                    step="5"
                    value={formData.credit_score}
                    onChange={handleChange}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>300 (Subprime)</span>
                    <span>650 (Fair)</span>
                    <span>750 (Prime)</span>
                    <span>900 (Excellent)</span>
                  </div>
                </div>

                <div className="sm:col-span-2 pt-2">
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      name="previous_default"
                      checked={formData.previous_default}
                      onChange={handleChange}
                      className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                    />
                    <div>
                      <span className="text-xs font-semibold text-slate-800 block">
                        Record of past loan or credit card default?
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Check if the applicant has any prior non-performing asset or written-off accounts on bureau.
                      </span>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Section 3: Employment Details */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Employment Stability</h2>
                  <p className="text-xs text-slate-500">Professional occupation and job tenure</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Employment Type
                  </label>
                  <select
                    name="employment_type"
                    value={formData.employment_type}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none bg-white transition-all"
                  >
                    <option value="Salaried">Salaried (Corporate / Government)</option>
                    <option value="Self-employed">Self-employed (Business / Professional)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Employment Duration (Years)
                  </label>
                  <input
                    type="number"
                    name="employment_duration"
                    step="0.5"
                    min="0"
                    max="50"
                    value={formData.employment_duration}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition-all"
                  />
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Benchmark: 2.0+ years for prime stability
                  </span>
                </div>
              </div>
            </div>

            {/* Section 4: Requested Loan Terms */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Calculator className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Requested Loan Facility</h2>
                  <p className="text-xs text-slate-500">Principal loan amount, tenure, and borrowing rate</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Loan Amount (INR) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-slate-400 font-medium">₹</span>
                    <input
                      type="number"
                      name="loan_amount"
                      step="10000"
                      value={formData.loan_amount}
                      onChange={handleChange}
                      className={`w-full pl-8 pr-3.5 py-2.5 rounded-xl border ${
                        formErrors.loan_amount ? 'border-rose-400 bg-rose-50/30' : 'border-slate-300'
                      } focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition-all`}
                    />
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    {formatINR(Number(formData.loan_amount) || 0)}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tenure (Years) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="loan_tenure"
                    min="1"
                    max="30"
                    step="1"
                    value={formData.loan_tenure}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition-all"
                  />
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    {Number(formData.loan_tenure) * 12} Installments
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Interest Rate (% p.a.) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="interest_rate"
                    step="0.25"
                    min="1"
                    max="30"
                    value={formData.interest_rate}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none transition-all"
                  />
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Monthly rate: {((Number(formData.interest_rate) || 0) / 12).toFixed(3)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Evaluating Hybrid AI Engines...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    <span>Submit & Run AI Assessment</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Form</span>
              </button>
            </div>
          </div>

          {/* Right Column: Live Solvency Preview Card */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs sticky top-20 space-y-5">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm pb-3 border-b border-slate-100">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>Real-Time Solvency Preview</span>
              </div>

              {/* Proposed EMI */}
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100 space-y-1">
                <span className="text-xs font-semibold text-blue-700 uppercase tracking-wider">
                  Proposed Monthly EMI
                </span>
                <p className="text-2xl font-black text-blue-900 font-mono">
                  {formatINR(liveCalculations.emi)}
                </p>
                <span className="text-[11px] text-blue-600/80 block">
                  P={formatINR(Number(formData.loan_amount) || 0)} @ {formData.interest_rate}% for {formData.loan_tenure} yrs
                </span>
              </div>

              {/* DTI Gauge Indicators */}
              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-slate-500">Existing DTI</span>
                    <span className="font-bold text-slate-700">{formatPercent(liveCalculations.existingDTI)}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-slate-400 h-1.5 rounded-full"
                      style={{ width: `${Math.min(100, liveCalculations.existingDTI)}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-slate-500">Projected Total DTI</span>
                    <span
                      className={`font-bold ${
                        liveCalculations.projectedDTI > 50
                          ? 'text-rose-600'
                          : liveCalculations.projectedDTI > 40
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                      }`}
                    >
                      {formatPercent(liveCalculations.projectedDTI)}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        liveCalculations.projectedDTI > 50
                          ? 'bg-rose-500'
                          : liveCalculations.projectedDTI > 40
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, liveCalculations.projectedDTI)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>Safe: &lt;= 40%</span>
                    <span>Max cap: 50%</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Est. Disposable Surplus</span>
                    <span
                      className={`font-bold text-sm ${
                        liveCalculations.disposable > 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {formatINR(liveCalculations.disposable)}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Income - (Existing EMI + Living Expenses + New EMI)
                  </span>
                </div>
              </div>

              {/* Informational Guidance */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 space-y-1.5">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <Info className="w-3.5 h-3.5 text-blue-600" />
                  <span>How scoring works</span>
                </div>
                <p className="leading-relaxed">
                  Upon submission, the Inference Engine evaluates 7 policy rules while Gaussian Naive Bayes calculates
                  multivariate class probabilities. The Hybrid Engine resolves the final classification.
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};
