import React, { useEffect, useState, useCallback } from 'react';
import { CreditCard, Scale, Printer, CheckCircle2, Receipt, ShieldAlert } from 'lucide-react';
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
import { formatCurrency, formatDate, formatDateTime } from '../utils/formatters';

const DISPUTE_CATEGORIES = [
  'Incorrect Vehicle Plate',
  'Not at Location / Time',
  'Emergency Exemption',
  'Unclear / Invalid Evidence',
  'Duplicate Citation',
  'Other',
];

const FinesPage = () => {
  const { user } = useAuth();
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1 });

  // Modals
  const [receiptFine, setReceiptFine] = useState(null);
  const [payModalFine, setPayModalFine] = useState(null);
  const [disputeModalFine, setDisputeModalFine] = useState(null);

  // Payment form state
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [payerName, setPayerName] = useState(user?.name || '');
  const [accountRef, setAccountRef] = useState('');
  const [paySubmitting, setPaySubmitting] = useState(false);
  const [payError, setPayError] = useState('');

  // Dispute form state
  const [disputeReason, setDisputeReason] = useState(DISPUTE_CATEGORIES[0]);
  const [disputeStatement, setDisputeStatement] = useState('');
  const [disputeFiles, setDisputeFiles] = useState([]);
  const [disputeSubmitting, setDisputeSubmitting] = useState(false);
  const [disputeError, setDisputeError] = useState('');

  const [banner, setBanner] = useState('');

  const fetchFines = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/fines', {
        params: { status: statusFilter, search, page, limit: 10 },
      });
      setFines(res.data.data || []);
      setPagination(res.data.pagination || { totalPages: 1 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, page]);

  useEffect(() => {
    fetchFines();
  }, [fetchFines]);

  const openReceipt = async (fineId) => {
    try {
      const res = await api.get(`/fines/${fineId}`);
      setReceiptFine(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!accountRef.trim()) {
      setPayError('Enter valid card number, UPI ID, or bank reference.');
      return;
    }

    setPaySubmitting(true);
    setPayError('');
    try {
      const res = await api.post(`/fines/${payModalFine._id}/pay`, {
        method: paymentMethod,
        payerName: payerName || user?.name,
        accountRef,
      });
      setBanner(res.data.message);
      setPayModalFine(null);
      setAccountRef('');
      await fetchFines();
      setReceiptFine(res.data.data);
    } catch (err) {
      setPayError(err.response?.data?.message || 'Payment failed');
    } finally {
      setPaySubmitting(false);
    }
  };

  const handleDisputeSubmit = async (e) => {
    e.preventDefault();
    if (!disputeStatement.trim()) {
      setDisputeError('Please write an explanation supporting your dispute.');
      return;
    }

    setDisputeSubmitting(true);
    setDisputeError('');
    try {
      const payload = new FormData();
      payload.append('fineId', disputeModalFine._id);
      payload.append('reasonCategory', disputeReason);
      payload.append('statement', disputeStatement);
      Array.from(disputeFiles).forEach((f) => payload.append('evidence', f));

      const res = await api.post('/disputes', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setBanner(res.data.message);
      setDisputeModalFine(null);
      setDisputeStatement('');
      setDisputeFiles([]);
      await fetchFines();
    } catch (err) {
      setDisputeError(err.response?.data?.message || 'Could not file dispute');
    } finally {
      setDisputeSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            {user?.role === 'citizen'
              ? 'My Fines & Online Payments'
              : user?.role === 'officer'
                ? 'Regional Citations Ledger'
                : 'All Fines & Collections'}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {user?.role === 'citizen'
              ? 'Review penalties issued to your registered vehicles, settle unpaid fines, or file a formal dispute.'
              : 'Monitor citation statuses, payment settlements, and disputed fines.'}
          </p>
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
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <SearchBar
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search citation #, vehicle plate, or offense..."
              className="flex-1"
            />
            <div className="w-full sm:w-52">
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                placeholder={null}
                options={[
                  { value: 'all', label: 'All Statuses' },
                  { value: 'unpaid', label: 'Unpaid' },
                  { value: 'paid', label: 'Paid' },
                  { value: 'disputed', label: 'Disputed' },
                  { value: 'refunded', label: 'Refunded' },
                  { value: 'cancelled', label: 'Cancelled' },
                ]}
              />
            </div>
          </div>

          {loading ? (
            <Loader label="Loading fines..." />
          ) : (
            <>
              <Table
                headers={['Citation #', 'Plate', 'Violation & Region', 'Due Date', 'Amount', 'Status', 'Actions']}
                data={fines}
                emptyMessage={
                  user?.role === 'citizen'
                    ? 'No citations found for your account. Add your vehicle plate in Profile if needed.'
                    : 'No citations match your filters.'
                }
                renderMobileCard={(f) => (
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-semibold text-slate-900 block">
                          {f.fineNumber}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Due {formatDate(f.dueDate)}
                        </span>
                      </div>
                      <StatusBadge status={f.status} />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="plate-chip">{f.vehiclePlate}</span>
                      <div className="text-right">
                        <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                          {formatCurrency(f.totalDue ?? f.amount)}
                        </span>
                        {f.lateFee > 0 && (
                          <span className="text-[11px] text-red-700 block">
                            incl. {formatCurrency(f.lateFee)} late fee
                          </span>
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{f.violationTitle}</p>
                      <p className="text-xs text-slate-500">{f.region?.name}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      <Button variant="outline" size="sm" onClick={() => openReceipt(f._id)}>
                        <Receipt size={13} /> Details
                      </Button>
                      {user?.role === 'citizen' && f.status === 'unpaid' && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setPayModalFine(f);
                            setPayError('');
                          }}
                        >
                          <CreditCard size={13} /> Pay
                        </Button>
                      )}
                      {user?.role === 'citizen' && ['unpaid', 'paid'].includes(f.status) && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setDisputeModalFine(f);
                            setDisputeError('');
                          }}
                        >
                          <Scale size={13} /> Dispute
                        </Button>
                      )}
                    </div>
                  </div>
                )}
                renderRow={(f) => (
                  <tr key={f._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="font-mono text-xs font-semibold text-slate-900 block">
                        {f.fineNumber}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {formatDate(f.createdAt)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="plate-chip">{f.vehiclePlate}</span>
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <p className="text-sm font-medium text-slate-900 truncate">{f.violationTitle}</p>
                      <p className="text-xs text-slate-500">{f.region?.name}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-700">
                      {formatDate(f.dueDate)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {formatCurrency(f.totalDue ?? f.amount)}
                      </div>
                      {f.lateFee > 0 && (
                        <div className="text-[11px] text-red-700">
                          incl. {formatCurrency(f.lateFee)} late fee ({f.daysOverdue}d)
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <StatusBadge status={f.status} />
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => openReceipt(f._id)}>
                          <Receipt size={13} />
                          Details
                        </Button>

                        {user?.role === 'citizen' && f.status === 'unpaid' && (
                          <Button
                            size="sm"
                            onClick={() => {
                              setPayModalFine(f);
                              setPayError('');
                            }}
                          >
                            <CreditCard size={13} />
                            Pay
                          </Button>
                        )}

                        {user?.role === 'citizen' && ['unpaid', 'paid'].includes(f.status) && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setDisputeModalFine(f);
                              setDisputeError('');
                            }}
                          >
                            <Scale size={13} />
                            Dispute
                          </Button>
                        )}
                      </div>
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

      {/* Payment Modal */}
      <Modal
        isOpen={Boolean(payModalFine)}
        onClose={() => setPayModalFine(null)}
        title={`Settle Citation ${payModalFine?.fineNumber}`}
        subtitle={`${payModalFine?.violationTitle} • Plate ${payModalFine?.vehiclePlate}`}
      >
        {payModalFine && (
          <form onSubmit={handlePaymentSubmit} className="space-y-4">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Base Penalty</span>
                <span className="font-mono text-slate-900 tabular-nums">{formatCurrency(payModalFine.amount)}</span>
              </div>
              {payModalFine.lateFee > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-red-700">Late Fee ({payModalFine.daysOverdue} day{payModalFine.daysOverdue === 1 ? '' : 's'} overdue)</span>
                  <span className="font-mono text-red-700 tabular-nums">+{formatCurrency(payModalFine.lateFee)}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-1.5 border-t border-slate-200">
                <span className="text-sm font-semibold text-slate-800">Total Payable</span>
                <span className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {formatCurrency(payModalFine.totalDue ?? payModalFine.amount)}
                </span>
              </div>
            </div>

            {payError && (
              <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3.5 py-2.5 rounded-lg">
                {payError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Payment Method
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'card', label: 'Debit / Credit Card' },
                  { id: 'upi', label: 'UPI Transfer' },
                  { id: 'netbanking', label: 'NetBanking' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                      paymentMethod === m.id
                        ? 'bg-civic-800 text-white border-civic-800'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <Input
              label="Payer Full Name"
              value={payerName}
              onChange={(e) => setPayerName(e.target.value)}
              required
            />

            <Input
              label={
                paymentMethod === 'card'
                  ? 'Card Number (Last 4 or Sandbox Card)'
                  : paymentMethod === 'upi'
                    ? 'UPI Handle'
                    : 'Bank Reference / Account Last 4'
              }
              value={accountRef}
              onChange={(e) => setAccountRef(e.target.value)}
              placeholder={
                paymentMethod === 'card'
                  ? '4242 4242 4242 4242'
                  : paymentMethod === 'upi'
                    ? 'driver@okbank'
                    : 'HDFC-8842'
              }
              inputClassName="font-mono"
              required
            />

            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="outline" onClick={() => setPayModalFine(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="success" disabled={paySubmitting}>
                {paySubmitting
                  ? 'Processing...'
                  : `Confirm Payment ${formatCurrency(payModalFine.totalDue ?? payModalFine.amount)}`}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Dispute Filing Modal */}
      <Modal
        isOpen={Boolean(disputeModalFine)}
        onClose={() => setDisputeModalFine(null)}
        title={`Contest Citation ${disputeModalFine?.fineNumber}`}
        subtitle={`Vehicle ${disputeModalFine?.vehiclePlate} • ${formatCurrency(disputeModalFine?.amount)}`}
      >
        {disputeModalFine && (
          <form onSubmit={handleDisputeSubmit} className="space-y-4">
            {disputeModalFine.status === 'paid' && (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs px-3.5 py-2.5 rounded-lg flex items-start gap-2">
                <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                <span>
                  This citation is already paid. If your dispute is approved, a full refund of{' '}
                  <strong>{formatCurrency(disputeModalFine.amount)}</strong> will be issued
                  automatically.
                </span>
              </div>
            )}

            {disputeError && (
              <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3.5 py-2.5 rounded-lg">
                {disputeError}
              </div>
            )}

            <Select
              label="Dispute Reason"
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              placeholder={null}
              options={DISPUTE_CATEGORIES.map((c) => ({ value: c, label: c }))}
              required
            />

            <Textarea
              label="Written Explanation"
              value={disputeStatement}
              onChange={(e) => setDisputeStatement(e.target.value)}
              rows={4}
              placeholder="Explain why this citation should be reviewed, cancelled, or refunded..."
              required
            />

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Supporting Evidence (Optional, up to 3 files)
              </label>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                onChange={(e) => setDisputeFiles(e.target.files)}
                className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-slate-300 file:text-xs file:font-medium file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="outline" onClick={() => setDisputeModalFine(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={disputeSubmitting}>
                {disputeSubmitting ? 'Submitting Dispute...' : 'Submit Dispute'}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Receipt & Citation Detail Modal */}
      <Modal
        isOpen={Boolean(receiptFine)}
        onClose={() => setReceiptFine(null)}
        title={`Official Citation ${receiptFine?.fineNumber}`}
        subtitle={`${receiptFine?.region?.name || ''} (${receiptFine?.region?.code || ''})`}
        size="lg"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer size={14} />
              Print Receipt
            </Button>
            <Button size="sm" onClick={() => setReceiptFine(null)}>
              Close
            </Button>
          </>
        }
      >
        {receiptFine && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs">
              <div>
                <span className="text-slate-500 block">Vehicle Plate</span>
                <span className="plate-chip mt-1">{receiptFine.vehiclePlate}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Penalty</span>
                <span className="font-mono text-sm font-bold text-slate-900 mt-1 block">
                  {formatCurrency(receiptFine.amount)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Due Date</span>
                <span className="font-medium text-slate-900 mt-1 block">
                  {formatDate(receiptFine.dueDate)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Status</span>
                <StatusBadge status={receiptFine.status} className="mt-1" />
              </div>
            </div>

            <div className="text-xs space-y-2 border border-slate-200 rounded-lg p-4">
              <div className="flex justify-between">
                <span className="text-slate-500">Violation</span>
                <span className="font-semibold text-slate-900">{receiptFine.violationTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Issued By</span>
                <span className="text-slate-800">
                  {receiptFine.issuedBy?.name} ({receiptFine.issuedBy?.badgeNumber || 'Officer'})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Demerit Points</span>
                <span className="font-mono text-slate-800">{receiptFine.demeritPoints} pts</span>
              </div>
              {receiptFine.payment?.transactionId && (
                <div className="pt-2 border-t border-slate-200 space-y-1.5">
                  <div className="flex justify-between text-emerald-800 font-semibold">
                    <span>Payment Transaction ID</span>
                    <span className="font-mono">{receiptFine.payment.transactionId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Paid On</span>
                    <span>{formatDateTime(receiptFine.payment.paidAt)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Method / Ref</span>
                    <span className="uppercase font-mono">
                      {receiptFine.payment.method} ({receiptFine.payment.last4})
                    </span>
                  </div>
                </div>
              )}
              {receiptFine.refund?.refundId && (
                <div className="pt-2 border-t border-slate-200 space-y-1.5 text-sky-900">
                  <div className="flex justify-between font-semibold">
                    <span>Refund Reference</span>
                    <span className="font-mono">{receiptFine.refund.refundId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Refunded Amount</span>
                    <span className="font-mono">{formatCurrency(receiptFine.refund.amount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Reason</span>
                    <span>{receiptFine.refund.reason}</span>
                  </div>
                </div>
              )}
            </div>

            {receiptFine.report?.evidenceFiles?.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Linked Violation Evidence ({receiptFine.report.reportNumber})
                </h4>
                <EvidenceViewer files={receiptFine.report.evidenceFiles} />
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default FinesPage;
