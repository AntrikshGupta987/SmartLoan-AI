import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { MetricCard } from '../components/MetricCard';
import { api } from '../services/api';
import { AnalyticsSummary } from '../types';
import { formatINR, formatPercent } from '../utils/formatters';
import {
  Users,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  CreditCard,
  IndianRupee,
  RefreshCw,
  Filter,
  BarChart3,
  PieChart as PieIcon,
  Layers,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ScatterChart,
  Scatter,
  ZAxis,
} from 'recharts';

export const AnalyticsPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterClass, setFilterClass] = useState<string>('All');
  const [filterEmp, setFilterEmp] = useState<string>('All');

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const data = await api.getAnalytics({
        classification: filterClass !== 'All' ? filterClass : undefined,
        employment_type: filterEmp !== 'All' ? filterEmp : undefined,
      });
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [filterClass, filterEmp]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header & Filter Controls */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
              <BarChart3 className="w-4 h-4" /> Real-Time Credit Intelligence
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              AI Analytics & Portfolio Dashboard
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Aggregated directly from SQLite applicant records and AI inference runs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Filter classification */}
            <div className="flex items-center gap-1.5 text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="All">All Classifications</option>
                <option value="Strong Candidate">Strong Candidate</option>
                <option value="Conditional Candidate">Conditional Candidate</option>
                <option value="Further Review Required">Further Review Required</option>
              </select>
            </div>

            {/* Filter employment */}
            <select
              value={filterEmp}
              onChange={(e) => setFilterEmp(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="All">All Employment</option>
              <option value="Salaried">Salaried</option>
              <option value="Self-employed">Self-employed</option>
            </select>

            {/* Refresh */}
            <button
              onClick={fetchAnalytics}
              disabled={loading}
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-600' : ''}`} />
            </button>
          </div>
        </div>

        {/* KPI Metric Cards */}
        {analytics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Total Applications"
              value={analytics.total_applications}
              subtitle="Logged in SQLite DB"
              icon={Users}
              color="blue"
            />
            <MetricCard
              title="Strong Candidates"
              value={analytics.strong_candidates}
              subtitle={`${
                analytics.total_applications > 0
                  ? ((analytics.strong_candidates / analytics.total_applications) * 100).toFixed(0)
                  : 0
              }% approval potential`}
              icon={CheckCircle2}
              color="emerald"
            />
            <MetricCard
              title="Conditional Candidates"
              value={analytics.conditional_candidates}
              subtitle="Subject to underwriting terms"
              icon={AlertTriangle}
              color="amber"
            />
            <MetricCard
              title="Further Review Required"
              value={analytics.review_required}
              subtitle="Policy limits or risk triggers"
              icon={AlertCircle}
              color="rose"
            />
          </div>
        )}

        {/* Financial Averages Bar */}
        {analytics && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Average Credit Score</span>
                <p className="text-xl font-bold font-mono text-slate-900 mt-0.5">
                  {analytics.average_credit_score.toFixed(0)}
                </p>
              </div>
              <CreditCard className="w-8 h-8 text-blue-500/30" />
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Average Loan Amount</span>
                <p className="text-xl font-bold font-mono text-slate-900 mt-0.5">
                  {formatINR(analytics.average_loan_amount)}
                </p>
              </div>
              <IndianRupee className="w-8 h-8 text-emerald-500/30" />
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Average Projected DTI</span>
                <p className="text-xl font-bold font-mono text-slate-900 mt-0.5">
                  {formatPercent(analytics.average_projected_dti)}
                </p>
              </div>
              <Layers className="w-8 h-8 text-indigo-500/30" />
            </div>
          </div>
        )}

        {/* Charts Row 1: Classification Pie & Credit Score Buckets */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Classification Distribution Pie Chart */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Application Classification Distribution</h3>
              <p className="text-xs text-slate-500">Breakdown of hybrid AI eligibility tiers</p>
            </div>

            <div className="h-64">
              {analytics && analytics.total_applications > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.classification_distribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={4}
                    >
                      {analytics.classification_distribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: number) => [
                        `${val} Applications (${((val / analytics.total_applications) * 100).toFixed(1)}%)`,
                        'Count',
                      ]}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      formatter={(value) => <span className="text-xs text-slate-600 font-medium">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No application records match filters.
                </div>
              )}
            </div>
          </div>

          {/* Credit Score Distribution Bar Chart */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Credit Score Tier Distribution</h3>
              <p className="text-xs text-slate-500">Applicant volume across standard bureau risk bands</p>
            </div>

            <div className="h-64">
              {analytics && analytics.credit_score_distribution.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.credit_score_distribution} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis
                      dataKey="range"
                      tick={{ fontSize: 10, fill: '#64748b' }}
                      angle={-15}
                      textAnchor="end"
                    />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} />
                    <Tooltip
                      formatter={(val: number) => [`${val} Applicants`, 'Count']}
                      labelStyle={{ fontSize: 12, fontWeight: 'bold' }}
                    />
                    <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No data available.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Charts Row 2: Income vs Loan Scatter & Risk Factors Frequency */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Income vs Loan Amount */}
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Monthly Income vs Requested Loan</h3>
              <p className="text-xs text-slate-500">Multivariate applicant financial leverage landscape</p>
            </div>

            <div className="h-72">
              {analytics && analytics.income_vs_loan_scatter.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis
                      type="number"
                      dataKey="income"
                      name="Monthly Income"
                      tick={{ fontSize: 10, fill: '#64748b' }}
                      tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                    />
                    <YAxis
                      type="number"
                      dataKey="loanAmount"
                      name="Loan Amount"
                      tick={{ fontSize: 10, fill: '#64748b' }}
                      tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`}
                    />
                    <Tooltip
                      cursor={{ strokeDasharray: '3 3' }}
                      formatter={(value: any, name: string) => [
                        name === 'Monthly Income' ? formatINR(Number(value)) : formatINR(Number(value)),
                        name,
                      ]}
                      labelFormatter={(_: any, payload: any) => {
                        const item = payload[0]?.payload;
                        return item ? `${item.applicant} (${item.classification})` : '';
                      }}
                    />
                    <Scatter name="Applicants" data={analytics.income_vs_loan_scatter} fill="#6366f1" />
                  </ScatterChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No data points available.
                </div>
              )}
            </div>
          </div>

          {/* Top Financial Risk Factors Distribution */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Most Frequent Risk Catalysts</h3>
              <p className="text-xs text-slate-500">Key friction points identified by the expert rules</p>
            </div>

            <div className="h-72">
              {analytics && analytics.risk_factor_distribution.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.risk_factor_distribution}
                    layout="vertical"
                    margin={{ top: 10, right: 10, left: 20, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
                    <YAxis
                      dataKey="factor"
                      type="category"
                      tick={{ fontSize: 9, fill: '#475569' }}
                      width={100}
                    />
                    <Tooltip formatter={(val: number) => [`${val} Applications`, 'Frequency']} />
                    <Bar dataKey="frequency" fill="#f43f5e" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No elevated risk factors recorded.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
