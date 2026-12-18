import React, { useEffect, useState, useCallback } from 'react';
import { Scale, CheckCircle2, XCircle, FileCheck2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Table from '../components/Table';
import Button from '../components/Button';
import Select from '../components/Select';
import Textarea from '../components/Textarea';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import EvidenceViewer from '../components/EvidenceViewer';
import Loader from '../components/Loader';
import { formatCurrency, formatDateTime } from '../utils/formatters';

const DisputesPage = () => {
  const { user } = useAuth();
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1 });

  const [activeDispute, setActiveDispute] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolving, setResolving] = useState(false);
  const [resolveError, setResolveError] = useState('');
  const [banner, setBanner] = useState('');

  const isStaff = ['officer', 'supervisor', 'finance', 'admin'].includes(user?.role);

  const fetchDisputes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/disputes', {
        params: { status: statusFilter, page, limit: 10 },
      });
      setDisputes(res.data.data || []);
      setPagination(res.data.pagination || { totalPages: 1 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    fetchDisputes();
  }, [fetchDisputes]);

  const handleResolve = async (decision) => {
    if (!resolutionNotes.trim()) {
      setResolveError('Enter formal resolution notes before approving or rejecting.');
      return;
    }

    setResolving(true);
    setResolveError('');
    try {
      const res = await api.patch(`/disputes/${activeDispute._id}/resolve`, {
        decision,
        resolutionNotes,
      });
      setBanner(res.data.message);
      setActiveDispute(null);
      setResolutionNotes('');
      await fetchDisputes();
    } catch (err) {
      setResolveError(err.response?.data?.message || 'Unable to process dispute decision');
    } finally {
      setResolving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
              {isStaff ? 'Dispute & Refund Review' : 'My Disputes & Refunds'}
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              {isStaff
                ? 'Evaluate contested citations, verify supporting evidence, and issue refunds or cancellations.'
                : 'Track the review status of your contested citations and processed refunds.'}
            </p>
          </div>

          <div className="w-full sm:w-52">
            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              placeholder={null}
              options={[
                { value: 'all', label: 'All Disputes' },
                { value: 'pending', label: 'Pending Review' },
                { value: 'approved', label: 'Approved' },
                { value: 'rejected', label: 'Rejected' },
              ]}
            />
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
          {loading ? (
            <Loader label="Loading disputes..." />
          ) : (
            <>
              <Table
                headers={['Dispute #', 'Citation & Plate', 'Reason', 'Refund Status', 'Status', '']}
                data={disputes}
                emptyMessage="No dispute records found."
                renderMobileCard={(d) => (
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-semibold text-slate-900 block">
                          {d.disputeNumber}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {formatDateTime(d.createdAt)}
                        </span>
                      </div>
                      <StatusBadge status={d.status} />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-slate-800">{d.fine?.fineNumber}</span>
                      <span className="plate-chip">{d.fine?.vehiclePlate}</span>
                      <span className="font-mono text-xs font-semibold text-slate-900">
                        {formatCurrency(d.fine?.amount)}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{d.reasonCategory}</p>
                      <p className="text-xs text-slate-500 line-clamp-2">{d.statement}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="text-xs text-slate-600">
                        {d.refundIssued
                          ? `Refunded ${formatCurrency(d.refundAmount)}`
                          : d.refundRequested
                            ? 'Refund Requested'
                            : 'Unpaid Citation'}
                      </span>
                      <Button
                        variant={isStaff && d.status === 'pending' ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => {
                          setActiveDispute(d);
                          setResolutionNotes(d.resolutionNotes || '');
                          setResolveError('');
                        }}
                      >
                        <Scale size={13} />
                        {isStaff && d.status === 'pending' ? 'Review' : 'Inspect'}
                      </Button>
                    </div>
                  </div>
                )}
                renderRow={(d) => (
                  <tr key={d._id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="font-mono text-xs font-semibold text-slate-900 block">
                        {d.disputeNumber}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {formatDateTime(d.createdAt)}
                      </span>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs text-slate-800">{d.fine?.fineNumber}</span>
                        <span className="plate-chip">{d.fine?.vehiclePlate}</span>
                      </div>
                      <span className="text-[11px] text-slate-500 block mt-0.5">
                        {formatCurrency(d.fine?.amount)} • {d.region?.name}
                      </span>
                    </td>
                    <td className="px-3 py-3 max-w-[180px]">
                      <p className="text-xs font-semibold text-slate-900 truncate">{d.reasonCategory}</p>
                      <p className="text-[11px] text-slate-500 truncate">{d.statement}</p>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-xs">
                      {d.refundIssued ? (
                        <div>
                          <span className="font-semibold text-emerald-700 block">
                            Refunded {formatCurrency(d.refundAmount)}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500">
                            {d.refundTransactionId}
                          </span>
                        </div>
                      ) : d.refundRequested ? (
                        <span className="text-amber-700 font-medium">Refund Requested</span>
                      ) : (
                        <span className="text-slate-400">Unpaid Citation</span>
                      )}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <StatusBadge status={d.status} />
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-right">
                      <Button
                        variant={isStaff && d.status === 'pending' ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => {
                          setActiveDispute(d);
                          setResolutionNotes(d.resolutionNotes || '');
                          setResolveError('');
                        }}
                      >
                        <Scale size={13} />
                        {isStaff && d.status === 'pending' ? 'Review' : 'Inspect'}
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
        isOpen={Boolean(activeDispute)}
        onClose={() => setActiveDispute(null)}
        title={`Dispute ${activeDispute?.disputeNumber}`}
        subtitle={`${activeDispute?.fine?.fineNumber} • Filed by ${activeDispute?.filedBy?.name}`}
        size="xl"
      >
        {activeDispute && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs">
              <div>
                <span className="text-slate-500 block">Vehicle Plate</span>
                <span className="plate-chip mt-1">{activeDispute.fine?.vehiclePlate}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Citation Amount</span>
                <span className="font-mono font-bold text-sm text-slate-900 mt-1 block">
                  {formatCurrency(activeDispute.fine?.amount)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Dispute Type</span>
                <span className="font-semibold text-slate-900 mt-1 block">
                  {activeDispute.refundRequested ? 'Paid Fine (Refund Eligible)' : 'Unpaid Citation Appeal'}
                </span>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Citizen Statement ({activeDispute.reasonCategory})
                </span>
                <StatusBadge status={activeDispute.status} />
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">{activeDispute.statement}</p>
            </div>

            {activeDispute.evidenceFiles?.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Citizen Counter-Evidence
                </h4>
                <EvidenceViewer files={activeDispute.evidenceFiles} />
              </div>
            )}

            {activeDispute.fine?.report?.evidenceFiles?.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Original Violation Evidence ({activeDispute.fine.report.reportNumber})
                </h4>
                <EvidenceViewer files={activeDispute.fine.report.evidenceFiles} />
              </div>
            )}

            {activeDispute.refundIssued && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-xs text-emerald-900 flex items-center justify-between">
                <span className="flex items-center gap-2 font-semibold">
                  <FileCheck2 size={16} />
                  Refund Issued: {formatCurrency(activeDispute.refundAmount)}
                </span>
                <span className="font-mono">{activeDispute.refundTransactionId}</span>
              </div>
            )}

            {isStaff && ['pending', 'under_review'].includes(activeDispute.status) ? (
              <div className="border-t border-slate-200 pt-4 space-y-3">
                {resolveError && (
                  <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3.5 py-2.5 rounded-lg">
                    {resolveError}
                  </div>
                )}
                <Textarea
                  label="Officer Determination Notes"
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  rows={3}
                  placeholder="Document findings from evidence review and reason for approval/rejection..."
                  required
                />
                <div className="flex flex-wrap justify-end gap-2.5">
                  <Button
                    variant="danger"
                    disabled={resolving}
                    onClick={() => handleResolve('rejected')}
                  >
                    <XCircle size={15} />
                    Reject Dispute
                  </Button>
                  <Button
                    variant="success"
                    disabled={resolving}
                    onClick={() => handleResolve('approved')}
                  >
                    <CheckCircle2 size={15} />
                    {activeDispute.refundRequested
                      ? 'Approve & Issue Refund'
                      : 'Approve & Cancel Fine'}
                  </Button>
                </div>
              </div>
            ) : (
              activeDispute.resolutionNotes && (
                <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 text-xs space-y-1">
                  <span className="font-semibold text-slate-700 block">
                    Determination Notes ({activeDispute.reviewedBy?.name || 'Officer'})
                  </span>
                  <p className="text-slate-700">{activeDispute.resolutionNotes}</p>
                </div>
              )
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default DisputesPage;
