import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { EligibilityBadge } from '../components/EligibilityBadge';
import { api } from '../services/api';
import { ApplicationListItem } from '../types';
import { formatINR, formatPercent } from '../utils/formatters';
import {
  History,
  Search,
  Filter,
  Download,
  Trash2,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  FileSpreadsheet,
  CheckCircle2,
} from 'lucide-react';

export const ApplicationHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<ApplicationListItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterClass, setFilterClass] = useState<string>('All');
  const [filterEmp, setFilterEmp] = useState<string>('All');

  // Deletion modal state
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteName, setDeleteName] = useState<string>('');
  const [deleting, setDeleting] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(null);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const data = await api.listApplications({
        search: searchTerm.trim() || undefined,
        classification: filterClass !== 'All' ? filterClass : undefined,
        employment_type: filterEmp !== 'All' ? filterEmp : undefined,
      });
      setApplications(data);
    } catch (err) {
      console.error('Failed to load applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [filterClass, filterEmp]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchApplications();
  };

  const confirmDelete = (app: ApplicationListItem) => {
    setDeleteId(app.application_id);
    setDeleteName(app.full_name);
  };

  const executeDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await api.deleteApplication(deleteId);
      setNotification(`Application ${deleteId} (${deleteName}) was successfully deleted.`);
      setDeleteId(null);
      fetchApplications();
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete application.');
    } finally {
      setDeleting(false);
    }
  };

  const exportCSV = () => {
    if (applications.length === 0) {
      alert('No application records to export.');
      return;
    }

    const headers = [
      'Application ID',
      'Applicant ID',
      'Full Name',
      'City',
      'Employment Type',
      'Monthly Income (INR)',
      'Loan Amount (INR)',
      'Tenure (Years)',
      'Credit Score',
      'Proposed EMI (INR)',
      'Projected DTI (%)',
      'Hybrid Classification',
      'Confidence (%)',
      'Risk Level',
      'Submission Timestamp',
    ];

    const rows = applications.map((a) => [
      `"${a.application_id}"`,
      `"${a.applicant_id}"`,
      `"${a.full_name}"`,
      `"${a.city}"`,
      `"${a.employment_type}"`,
      a.monthly_income,
      a.loan_amount,
      a.loan_tenure,
      a.credit_score,
      a.proposed_emi,
      a.projected_dti,
      `"${a.hybrid_classification}"`,
      a.confidence_score,
      `"${a.risk_level}"`,
      `"${a.created_at}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `smartloan_applications_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
              <History className="w-4 h-4" /> SQLite Application Registry
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Application Records & Audit Archive
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Persisted borrower submissions, financial calculations, and AI decision outputs.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={exportCSV}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm shadow-emerald-500/20 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
            <Link
              to="/apply"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm shadow-blue-500/20 transition-all"
            >
              <span>+ New Application</span>
            </Link>
          </div>
        </div>

        {notification && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{notification}</span>
            </div>
            <button onClick={() => setNotification(null)} className="text-emerald-600 hover:text-emerald-800">
              ✕
            </button>
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="w-full md:w-96 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by name, ID, or city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </form>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Filter className="w-3.5 h-3.5" />
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-700 bg-white"
              >
                <option value="All">All Classifications</option>
                <option value="Strong Candidate">Strong Candidate</option>
                <option value="Conditional Candidate">Conditional Candidate</option>
                <option value="Further Review Required">Further Review Required</option>
              </select>
            </div>

            <select
              value={filterEmp}
              onChange={(e) => setFilterEmp(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-700 bg-white"
            >
              <option value="All">All Occupations</option>
              <option value="Salaried">Salaried</option>
              <option value="Self-employed">Self-employed</option>
            </select>

            <button
              onClick={fetchApplications}
              disabled={loading}
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-600' : ''}`} />
            </button>
          </div>
        </div>

        {/* Applications Data Table */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          {loading ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs text-slate-500 font-medium">Querying SQLite Application Archive...</p>
            </div>
          ) : applications.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <FileSpreadsheet className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-700">No Application Records Found</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                No stored records match your search or filter parameters. Try clearing your filters or submit a new
                application.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Application ID</th>
                    <th className="py-3 px-4">Applicant</th>
                    <th className="py-3 px-4">City</th>
                    <th className="py-3 px-4">Monthly Income</th>
                    <th className="py-3 px-4">Loan Request</th>
                    <th className="py-3 px-4">Credit Score</th>
                    <th className="py-3 px-4">Projected DTI</th>
                    <th className="py-3 px-4">AI Classification</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-600">
                        {app.application_id}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900">
                        <div>{app.full_name}</div>
                        <span className="text-[10px] text-slate-400 font-normal">{app.employment_type}</span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{app.city}</td>
                      <td className="py-3.5 px-4 font-mono font-medium text-slate-800">
                        {formatINR(app.monthly_income)}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-medium text-slate-800">
                        {formatINR(app.loan_amount)}
                        <span className="text-[10px] text-slate-400 block font-normal">
                          {app.loan_tenure} Years
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        {app.credit_score}
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <span
                          className={`font-semibold ${
                            app.projected_dti > 50
                              ? 'text-rose-600'
                              : app.projected_dti > 40
                              ? 'text-amber-600'
                              : 'text-emerald-600'
                          }`}
                        >
                          {formatPercent(app.projected_dti)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <EligibilityBadge classification={app.hybrid_classification} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap text-[11px]">
                        {app.created_at.slice(0, 10)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/assessment/${app.application_id}`}
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                            title="View Full Assessment"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => confirmDelete(app)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Delete Confirmation Modal */}
        {deleteId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="text-center space-y-1">
                <h3 className="text-lg font-bold text-slate-900">Delete Application Record?</h3>
                <p className="text-xs text-slate-500">
                  Are you sure you want to permanently delete application{' '}
                  <strong className="text-slate-900">{deleteId}</strong> for{' '}
                  <strong className="text-slate-900">{deleteName}</strong>? All associated assessments and rule logs will
                  be purged from SQLite.
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteId(null)}
                  disabled={deleting}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={executeDelete}
                  disabled={deleting}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors"
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
