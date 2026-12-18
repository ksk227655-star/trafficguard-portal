import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  ClipboardCheck,
  Receipt,
  Scale,
  MapPin,
  ArrowUpRight,
  AlertCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import { formatCurrency, formatDate } from '../utils/formatters';

const StatTile = ({ label, value, hint, icon: Icon, accent = 'default' }) => {
  const accentStyles = {
    default: 'border-slate-200',
    navy: 'border-l-4 border-l-civic-800 border-slate-200',
    amber: 'border-l-4 border-l-amber-600 border-slate-200',
    emerald: 'border-l-4 border-l-emerald-700 border-slate-200',
    crimson: 'border-l-4 border-l-red-700 border-slate-200',
  };

  const iconBg = {
    default: 'bg-slate-100 text-slate-600',
    navy: 'bg-civic-50 text-civic-800',
    amber: 'bg-amber-50 text-amber-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    crimson: 'bg-red-50 text-red-700',
  };

  return (
    <div className={`bg-white border rounded-xl p-4 sm:p-5 shadow-card ${accentStyles[accent] || accentStyles.default}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-medium text-slate-500 block">{label}</span>
          <span className="font-display text-2xl font-bold text-slate-900 mt-1 block tabular-nums">
            {value}
          </span>
        </div>
        {Icon && (
          <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${iconBg[accent] || iconBg.default}`}>
            <Icon size={17} />
          </div>
        )}
      </div>
      {hint && <span className="text-[11px] text-slate-500 mt-2 block">{hint}</span>}
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await api.get('/admin/summary');
        setSummary(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load dashboard summary');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
              {user?.role === 'admin'
                ? 'Municipal Operations Overview'
                : user?.role === 'officer'
                  ? 'Regional Enforcement Desk'
                  : `Welcome, ${user?.name}`}
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              {user?.role === 'officer' && user?.region
                ? `Assigned jurisdiction: ${user.region.name} (${user.region.code})`
                : user?.role === 'admin'
                  ? 'System-wide compliance metrics, fine collections, and regional queues.'
                  : 'Track submitted violation reports, settle active citations, or contest fines.'}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {user?.role === 'citizen' && (
              <>
                <Link to="/lookup">
                  <Button variant="outline" size="sm">Check Any Plate</Button>
                </Link>
                <Link to="/report-violation">
                  <Button size="sm">
                    <Camera size={15} />
                    Report Violation
                  </Button>
                </Link>
              </>
            )}
            {user?.role === 'officer' && (
              <>
                <Link to="/officer/issue-fine">
                  <Button variant="outline" size="sm">Issue Direct Citation</Button>
                </Link>
                <Link to="/officer/queue">
                  <Button size="sm">
                    <ClipboardCheck size={15} />
                    Open Verification Queue
                  </Button>
                </Link>
              </>
            )}
            {user?.role === 'admin' && (
              <>
                <Link to="/admin/regions">
                  <Button variant="outline" size="sm">Regions & Fee Rules</Button>
                </Link>
                <Link to="/admin/users">
                  <Button size="sm">Manage Officers</Button>
                </Link>
              </>
            )}
          </div>
        </div>

        {loading ? (
          <Loader label="Loading operational data..." />
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-800 text-sm px-4 py-3 rounded-lg flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        ) : (
          <>
            {summary?.role === 'citizen' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatTile
                    label="Reports Submitted"
                    value={summary.metrics.totalReports}
                    hint={`${summary.metrics.verifiedReports} verified • ${summary.metrics.pendingReports} in review`}
                    icon={Camera}
                    accent="navy"
                  />
                  <StatTile
                    label="Outstanding Fines"
                    value={formatCurrency(summary.metrics.unpaidTotal)}
                    hint={`${summary.metrics.unpaidFinesCount} unpaid citation(s)`}
                    icon={Receipt}
                    accent={summary.metrics.unpaidFinesCount > 0 ? 'crimson' : 'emerald'}
                  />
                  <StatTile
                    label="Total Settled"
                    value={formatCurrency(summary.metrics.paidTotal)}
                    hint="Paid citations on record"
                    icon={CheckCircle2}
                    accent="emerald"
                  />
                  <StatTile
                    label="Active Disputes"
                    value={summary.metrics.openDisputes}
                    hint="Pending officer determination"
                    icon={Scale}
                    accent="amber"
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card
                    title="Recent Violation Reports"
                    subtitle="Evidence submissions you filed"
                    action={
                      <Link to="/reports" className="text-xs font-semibold text-civic-800 hover:underline inline-flex items-center gap-1">
                        View all <ArrowUpRight size={13} />
                      </Link>
                    }
                  >
                    {summary.recentReports.length === 0 ? (
                      <p className="text-sm text-slate-500 py-4">
                        You have not submitted any violation reports yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {summary.recentReports.map((r) => (
                          <Link
                            key={r._id}
                            to="/reports"
                            className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-slate-900">
                                  {r.reportNumber}
                                </span>
                                <span className="plate-chip">{r.vehiclePlate}</span>
                              </div>
                              <p className="text-xs text-slate-600 truncate mt-1">
                                {r.violationType} • {r.region?.name}
                              </p>
                            </div>
                            <StatusBadge status={r.status} />
                          </Link>
                        ))}
                      </div>
                    )}
                  </Card>

                  <Card
                    title="Linked Vehicle Citations"
                    subtitle="Fines linked to your account or registered plates"
                    action={
                      <Link to="/fines" className="text-xs font-semibold text-civic-800 hover:underline inline-flex items-center gap-1">
                        Manage fines <ArrowUpRight size={13} />
                      </Link>
                    }
                  >
                    {summary.recentFines.length === 0 ? (
                      <p className="text-sm text-slate-500 py-4">
                        No fines recorded against your registered plates.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {summary.recentFines.map((f) => (
                          <Link
                            key={f._id}
                            to="/fines"
                            className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-slate-900">
                                  {f.fineNumber}
                                </span>
                                <span className="plate-chip">{f.vehiclePlate}</span>
                              </div>
                              <p className="text-xs text-slate-600 truncate mt-1">
                                {f.violationTitle} • Due {formatDate(f.dueDate)}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="font-mono text-sm font-bold text-slate-900 block tabular-nums">
                                {formatCurrency(f.amount)}
                              </span>
                              <StatusBadge status={f.status} />
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </Card>
                </div>

                {/* Citizen Service Shortcuts */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Link
                    to="/report-violation"
                    className="bg-white border border-slate-200 hover:border-civic-700 rounded-xl p-4 shadow-card transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-civic-50 text-civic-800 flex items-center justify-center">
                        <Camera size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Submit Evidence</p>
                        <p className="text-xs text-slate-500">Report a new violation</p>
                      </div>
                    </div>
                    <ArrowUpRight size={16} className="text-slate-400" />
                  </Link>

                  <Link
                    to="/fines"
                    className="bg-white border border-slate-200 hover:border-civic-700 rounded-xl p-4 shadow-card transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                        <Receipt size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Settle Fines</p>
                        <p className="text-xs text-slate-500">Pay online & print receipts</p>
                      </div>
                    </div>
                    <ArrowUpRight size={16} className="text-slate-400" />
                  </Link>

                  <Link
                    to="/disputes"
                    className="bg-white border border-slate-200 hover:border-civic-700 rounded-xl p-4 shadow-card transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                        <Scale size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Disputes & Refunds</p>
                        <p className="text-xs text-slate-500">Contest citations online</p>
                      </div>
                    </div>
                    <ArrowUpRight size={16} className="text-slate-400" />
                  </Link>
                </div>
              </>
            )}

            {summary?.role === 'officer' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatTile
                    label="New Queue Reports"
                    value={summary.metrics.pendingQueue}
                    hint={`${summary.metrics.underReview} currently under review`}
                    icon={Clock}
                    accent="amber"
                  />
                  <StatTile
                    label="Verified Violations"
                    value={summary.metrics.verifiedTotal}
                    hint="Citations issued in your region"
                    icon={ClipboardCheck}
                    accent="emerald"
                  />
                  <StatTile
                    label="Regional Collections"
                    value={formatCurrency(summary.metrics.collectedAmount)}
                    hint={`${summary.metrics.unpaidFinesCount} unpaid regional citations`}
                    icon={Receipt}
                    accent="navy"
                  />
                  <StatTile
                    label="Open Disputes"
                    value={summary.metrics.pendingDisputes}
                    hint="Awaiting officer resolution"
                    icon={Scale}
                    accent={summary.metrics.pendingDisputes > 0 ? 'crimson' : 'default'}
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card
                    title="Incoming Verification Queue"
                    subtitle="Citizen evidence awaiting regional review"
                    action={
                      <Link to="/officer/queue" className="text-xs font-semibold text-civic-800 hover:underline">
                        Open workbench
                      </Link>
                    }
                  >
                    {summary.recentReports.length === 0 ? (
                      <div className="flex items-center gap-2 text-sm text-emerald-700 py-4">
                        <CheckCircle2 size={16} />
                        <span>All regional reports have been reviewed.</span>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {summary.recentReports.map((r) => (
                          <div key={r._id} className="py-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-slate-900">
                                  {r.reportNumber}
                                </span>
                                <span className="plate-chip">{r.vehiclePlate}</span>
                              </div>
                              <p className="text-xs text-slate-600 truncate mt-1">
                                {r.violationType} — {r.location}
                              </p>
                            </div>
                            <StatusBadge status={r.status} />
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>

                  <Card
                    title="Pending Regional Disputes"
                    subtitle="Contested fines & refund requests"
                    action={
                      <Link to="/disputes" className="text-xs font-semibold text-civic-800 hover:underline">
                        Review disputes
                      </Link>
                    }
                  >
                    {summary.recentDisputes.length === 0 ? (
                      <div className="flex items-center gap-2 text-sm text-slate-500 py-4">
                        <Clock size={16} />
                        <span>No pending disputes in your region.</span>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {summary.recentDisputes.map((d) => (
                          <div key={d._id} className="py-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-slate-900">
                                  {d.disputeNumber}
                                </span>
                                <span className="text-xs text-slate-500">
                                  ({d.fine?.fineNumber})
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 truncate mt-1">
                                {d.reasonCategory} • {d.filedBy?.name}
                              </p>
                            </div>
                            <StatusBadge status={d.status} />
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </div>
              </>
            )}

            {['admin', 'supervisor', 'finance'].includes(summary?.role) && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatTile
                    label="Total Violation Reports"
                    value={summary.metrics.totalReports}
                    hint={`${summary.metrics.pendingReports} pending • ${summary.metrics.verifiedReports} verified`}
                    icon={ClipboardCheck}
                    accent="navy"
                  />
                  <StatTile
                    label="Collected Revenue"
                    value={formatCurrency(summary.metrics.collectedAmount)}
                    hint={`${summary.metrics.totalFines} total citations issued`}
                    icon={Receipt}
                    accent="emerald"
                  />
                  <StatTile
                    label="Outstanding Fines"
                    value={formatCurrency(summary.metrics.unpaidAmount)}
                    hint="Awaiting citizen settlement"
                    icon={Clock}
                    accent="amber"
                  />
                  <StatTile
                    label="Disputes & Refunds"
                    value={summary.metrics.openDisputes}
                    hint={`${formatCurrency(summary.metrics.refundedAmount)} refunded to date`}
                    icon={Scale}
                    accent="crimson"
                  />
                </div>

                <Card
                  title="Enforcement Activity by Region"
                  subtitle="Report volume, verification throughput, and citation collections across active districts"
                  noPadding
                >
                  {/* Mobile cards */}
                  <div className="md:hidden divide-y divide-slate-100">
                    {summary.regionalBreakdown.map((reg) => (
                      <div key={reg._id} className="p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{reg.name}</p>
                            <p className="text-xs font-mono text-slate-500">{reg.code} • {reg.city}</p>
                          </div>
                          <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                            {formatCurrency(reg.collected)}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                          <div>
                            <span className="text-slate-400 block">Reports</span>
                            <span className="font-semibold text-slate-800">{reg.reportsTotal}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Pending</span>
                            <span className="font-semibold text-amber-700">{reg.reportsPending}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Outstanding</span>
                            <span className="font-mono text-slate-700">{formatCurrency(reg.outstanding)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="hidden md:block overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                            Region
                          </th>
                          <th className="px-5 py-3 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                            Reports
                          </th>
                          <th className="px-5 py-3 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                            Pending
                          </th>
                          <th className="px-5 py-3 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                            Verified
                          </th>
                          <th className="px-5 py-3 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                            Collected
                          </th>
                          <th className="px-5 py-3 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                            Outstanding
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {summary.regionalBreakdown.map((reg) => {
                          const totalProcessed = reg.reportsTotal || 0;
                          const verifiedPct =
                            totalProcessed > 0
                              ? Math.round((reg.reportsVerified / totalProcessed) * 100)
                              : 0;
                          return (
                            <tr key={reg._id} className="hover:bg-slate-50/70">
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-2.5">
                                  <MapPin size={15} className="text-civic-700 shrink-0" />
                                  <div className="min-w-[160px]">
                                    <p className="text-sm font-semibold text-slate-900">{reg.name}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className="text-[11px] font-mono text-slate-500">
                                        {reg.code}
                                      </span>
                                      <div className="flex-1 max-w-[90px] h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                          className="h-full bg-emerald-600 rounded-full"
                                          style={{ width: `${verifiedPct}%` }}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-5 py-3.5 text-right text-sm font-medium text-slate-800 tabular-nums">
                                {reg.reportsTotal}
                              </td>
                              <td className="px-5 py-3.5 text-right text-sm font-medium text-amber-700 tabular-nums">
                                {reg.reportsPending}
                              </td>
                              <td className="px-5 py-3.5 text-right text-sm font-medium text-emerald-700 tabular-nums">
                                {reg.reportsVerified}
                              </td>
                              <td className="px-5 py-3.5 text-right font-mono text-sm font-semibold text-slate-900 tabular-nums">
                                {formatCurrency(reg.collected)}
                              </td>
                              <td className="px-5 py-3.5 text-right font-mono text-sm text-slate-600 tabular-nums">
                                {formatCurrency(reg.outstanding)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
