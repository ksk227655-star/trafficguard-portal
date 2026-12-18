import React, { useEffect, useState, useCallback } from 'react';
import { ClipboardCheck, CheckCircle2, XCircle, MapPin, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Table from '../components/Table';
import Button from '../components/Button';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import EvidenceViewer from '../components/EvidenceViewer';
import Loader from '../components/Loader';
import { formatCurrency, formatDateTime } from '../utils/formatters';

const OfficerQueue = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1 });

  const [activeReport, setActiveReport] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [decisionMode, setDecisionMode] = useState('verified');
  const [fineAmount, setFineAmount] = useState('');
  const [dueDays, setDueDays] = useState('15');
  const [reviewNotes, setReviewNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');
  const [banner, setBanner] = useState('');

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports', {
        params: {
          status: statusFilter,
          region: user?.role === 'admin' ? regionFilter : undefined,
          search,
          page,
          limit: 10,
        },
      });
      setReports(res.data.data || []);
      setPagination(res.data.pagination || { totalPages: 1 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, regionFilter, search, page, user?.role]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  useEffect(() => {
    if (user?.role === 'admin') {
      api.get('/regions').then((res) => setRegions(res.data.data || [])).catch(() => {});
    }
  }, [user?.role]);

  const openWorkbench = async (reportId) => {
    setDetailLoading(true);
    setActionError('');
    try {
      const res = await api.get(`/reports/${reportId}`);
      const r = res.data.data;
      setActiveReport(r);
      setDecisionMode('verified');
      setFineAmount(String(r.violationRule?.baseFine || 100));
      setDueDays('15');
      setReviewNotes(r.reviewNotes || '');
      setRejectionReason(r.rejectionReason || '');
    } catch (err) {
      console.error(err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleClaim = async () => {
    if (!activeReport) return;
    setSubmitting(true);
    setActionError('');
    try {
      await api.patch(`/reports/${activeReport._id}/claim`);
      await openWorkbench(activeReport._id);
      await fetchReports();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not claim report');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecision = async (e) => {
    e.preventDefault();
    if (!activeReport) return;

    if (decisionMode === 'rejected' && !rejectionReason.trim()) {
      setActionError('Provide a clear rejection reason for the audit log.');
      return;
    }

    setSubmitting(true);
    setActionError('');
    try {
      const res = await api.patch(`/reports/${activeReport._id}/verify`, {
        decision: decisionMode,
        fineAmount: decisionMode === 'verified' ? Number(fineAmount) : undefined,
        dueDays: decisionMode === 'verified' ? Number(dueDays) : undefined,
        reviewNotes,
        rejectionReason: decisionMode === 'rejected' ? rejectionReason : undefined,
      });
      setBanner(res.data.message);
      setActiveReport(null);
      await fetchReports();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Unable to process verification decision');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
              {user?.role === 'admin' ? 'All Violation Reports' : 'Region Verification Queue'}
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              {user?.role === 'officer' && user?.region
                ? `Reviewing evidence submitted within ${user.region.name} (${user.region.code}).`
                : 'Inspect citizen evidence, verify violations, and generate statutory citations.'}
            </p>
          </div>
        </div>

        {banner && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm px-4 py-3 rounded-lg flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} />
              {banner}
            </span>
            <button onClick={() => setBanner('')} className="text-xs underline">
              Dismiss
            </button>
          </div>
        )}

        <Card>
          <div className="flex flex-col md:flex-row gap-3 mb-5">
            <SearchBar
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search report #, vehicle plate, or street..."
              className="flex-1"
            />
            <div className="flex flex-col sm:flex-row gap-3">
              {user?.role === 'admin' && (
                <div className="w-full sm:w-52">
                  <Select
                    value={regionFilter}
                    onChange={(e) => {
                      setRegionFilter(e.target.value);
                      setPage(1);
                    }}
                    placeholder="All Regions"
                    options={regions.map((r) => ({ value: r._id, label: `${r.name} (${r.code})` }))}
                  />
                </div>
              )}
              <div className="w-full sm:w-48">
                <Select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  placeholder={null}
                  options={[
                    { value: 'all', label: 'All Statuses' },
                    { value: 'submitted', label: 'Submitted' },
                    { value: 'under_review', label: 'Under Review' },
                    { value: 'info_requested', label: 'Info Requested' },
                    { value: 'verified', label: 'Verified' },
                    { value: 'rejected', label: 'Rejected' },
                  ]}
                />
              </div>
            </div>
          </div>

          {loading ? (
            <Loader label="Loading verification queue..." />
          ) : (
            <>
              <Table
                headers={['Report ID', 'Vehicle', 'Offense & Location', 'Region', 'Reporter', 'Status', '']}
                data={reports}
                emptyMessage="No reports found in this queue."
                renderMobileCard={(r) => (
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-semibold text-slate-900 block">
                          {r.reportNumber}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {formatDateTime(r.incidentDate)}
                        </span>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="plate-chip">{r.vehiclePlate}</span>
                      <span className="text-xs text-slate-500">{r.evidenceFiles?.length || 0} file(s)</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{r.violationType}</p>
                      <p className="text-xs text-slate-500">{r.location} • {r.region?.name}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="text-xs text-slate-500">By {r.reportedBy?.name}</span>
                      <Button
                        variant={['submitted', 'under_review'].includes(r.status) ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => openWorkbench(r._id)}
                      >
                        <ClipboardCheck size={13} />
                        {['submitted', 'under_review'].includes(r.status) ? 'Verify' : 'Inspect'}
                      </Button>
                    </div>
                  </div>
                )}
                renderRow={(r) => (
                  <tr key={r._id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="font-mono text-xs font-semibold text-slate-900 block">
                        {r.reportNumber}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {formatDateTime(r.incidentDate)}
                      </span>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="plate-chip">{r.vehiclePlate}</span>
                      <span className="block text-[11px] text-slate-500 mt-1">
                        {r.evidenceFiles?.length || 0} file(s)
                      </span>
                    </td>
                    <td className="px-3 py-3 max-w-[190px]">
                      <p className="text-xs font-semibold text-slate-900 truncate">{r.violationType}</p>
                      <p className="text-[11px] text-slate-500 truncate">{r.location}</p>
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-700 max-w-[130px] truncate">
                      {r.region?.name}
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-700 whitespace-nowrap">
                      {r.reportedBy?.name}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-right">
                      <Button
                        variant={['submitted', 'under_review'].includes(r.status) ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => openWorkbench(r._id)}
                      >
                        <ClipboardCheck size={13} />
                        {['submitted', 'under_review'].includes(r.status) ? 'Verify' : 'Inspect'}
                      </Button>
                    </td>
                  </tr>
                )}
              />
              <Pagination
                currentPage={page}
                totalPages={pagination.totalPages}
                onPageChange={setPage}
              />
            </>
          )}
        </Card>
      </div>

      <Modal
        isOpen={Boolean(activeReport) || detailLoading}
        onClose={() => setActiveReport(null)}
        title={activeReport ? `Verification Workbench — ${activeReport.reportNumber}` : 'Loading...'}
        subtitle={
          activeReport
            ? `${activeReport.region?.name} (${activeReport.region?.code}) • Reported by ${activeReport.reportedBy?.name}`
            : ''
        }
        size="2xl"
      >
        {detailLoading ? (
          <Loader />
        ) : (
          activeReport && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                <EvidenceViewer files={activeReport.evidenceFiles} />

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                    <div className="flex items-center gap-2">
                      <span className="plate-chip">{activeReport.vehiclePlate}</span>
                      <span className="text-slate-600 font-medium">{activeReport.vehicleType}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-slate-600">
                      <MapPin size={13} /> {activeReport.location}
                    </span>
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed pt-1">
                    {activeReport.description}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="border border-slate-200 rounded-lg p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Current Status</span>
                    <StatusBadge status={activeReport.status} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Offense Code</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {activeReport.violationRule?.code} — {activeReport.violationType}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Statutory Base Fine</span>
                    <span className="font-mono font-bold text-slate-900">
                      {formatCurrency(activeReport.violationRule?.baseFine)}
                    </span>
                  </div>

                  {activeReport.status === 'submitted' && (
                    <div className="pt-2 border-t border-slate-200">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={handleClaim}
                        disabled={submitting}
                      >
                        <ShieldCheck size={14} />
                        Claim Report & Mark Under Review
                      </Button>
                    </div>
                  )}
                </div>

                {['submitted', 'under_review'].includes(activeReport.status) ? (
                  <form
                    onSubmit={handleDecision}
                    className="border border-slate-200 rounded-lg p-4 space-y-4 bg-white"
                  >
                    <h4 className="font-display text-sm font-bold text-slate-900">
                      Officer Determination
                    </h4>

                    {actionError && (
                      <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3 py-2 rounded-lg">
                        {actionError}
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setDecisionMode('verified')}
                        className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors ${
                          decisionMode === 'verified'
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        Verify & Issue Fine
                      </button>
                      <button
                        type="button"
                        onClick={() => setDecisionMode('info_requested')}
                        className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors ${
                          decisionMode === 'info_requested'
                            ? 'bg-amber-600 text-white border-amber-600'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        Request Info
                      </button>
                      <button
                        type="button"
                        onClick={() => setDecisionMode('rejected')}
                        className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors ${
                          decisionMode === 'rejected'
                            ? 'bg-red-700 text-white border-red-700'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        Reject
                      </button>
                    </div>

                    {decisionMode === 'verified' ? (
                      <>
                        <div className="grid grid-cols-2 gap-3">
                          <Input
                            label="Fine Amount ($)"
                            type="number"
                            min="1"
                            step="1"
                            value={fineAmount}
                            onChange={(e) => setFineAmount(e.target.value)}
                            inputClassName="font-mono"
                            required
                          />
                          <Input
                            label="Payment Term (Days)"
                            type="number"
                            min="1"
                            max="90"
                            value={dueDays}
                            onChange={(e) => setDueDays(e.target.value)}
                            inputClassName="font-mono"
                            required
                          />
                        </div>
                        <Textarea
                          label="Verification Notes"
                          value={reviewNotes}
                          onChange={(e) => setReviewNotes(e.target.value)}
                          rows={3}
                          placeholder="Confirm evidence clarity, plate match, location, and timestamp..."
                          className="min-h-[90px]"
                        />
                      </>
                    ) : decisionMode === 'info_requested' ? (
                      <Textarea
                        label="What information is needed? (required)"
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                        placeholder="e.g. Please provide a clearer image of the plate or a longer video clip..."
                        rows={3}
                        required
                      />
                    ) : (
                      <>
                        <Textarea
                          label="Rejection Reason (required)"
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          placeholder="Explain why the evidence is insufficient or invalid..."
                          rows={3}
                          required
                        />
                        <Textarea
                          label="Internal Notes (optional)"
                          value={reviewNotes}
                          onChange={(e) => setReviewNotes(e.target.value)}
                          rows={2}
                          className="min-h-[70px]"
                        />
                      </>
                    )}
                  </form>
                ) : (
                  <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 text-xs space-y-2">
                    <span className="font-semibold text-slate-700 block">Finalized Decision</span>
                    {activeReport.fine && (
                      <p className="text-emerald-800 font-medium">
                        Citation <span className="font-mono">{activeReport.fine.fineNumber}</span>{' '}
                        issued for {formatCurrency(activeReport.fine.amount)}.
                      </p>
                    )}
                    {activeReport.reviewNotes && (
                      <p className="text-slate-700">Notes: {activeReport.reviewNotes}</p>
                    )}
                    {activeReport.rejectionReason && (
                      <p className="text-red-700">Reason: {activeReport.rejectionReason}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default OfficerQueue;
