import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Eye, Clock, MapPin } from 'lucide-react';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Table from '../components/Table';
import Button from '../components/Button';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import EvidenceViewer from '../components/EvidenceViewer';
import Loader from '../components/Loader';
import { formatCurrency, formatDateTime } from '../utils/formatters';

const MyReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [selectedReport, setSelectedReport] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports', {
        params: { status: statusFilter, search, page, limit: 10 },
      });
      setReports(res.data.data || []);
      setPagination(res.data.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, page]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const openReportDetail = async (id) => {
    setDetailLoading(true);
    try {
      const res = await api.get(`/reports/${id}`);
      setSelectedReport(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
              My Violation Reports
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Track verification progress, officer review notes, and generated citations.
            </p>
          </div>
          <Link to="/report-violation">
            <Button size="sm">
              <Camera size={15} />
              New Report
            </Button>
          </Link>
        </div>

        <Card>
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <SearchBar
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search report #, plate, or intersection..."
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
                  { value: 'submitted', label: 'Submitted' },
                  { value: 'under_review', label: 'Under Review' },
                  { value: 'info_requested', label: 'Info Requested' },
                  { value: 'verified', label: 'Verified' },
                  { value: 'rejected', label: 'Rejected' },
                ]}
              />
            </div>
          </div>

          {loading ? (
            <Loader label="Loading your reports..." />
          ) : (
            <>
              <Table
                headers={['Report ID', 'Vehicle', 'Offense & Location', 'Region', 'Status', 'Result', '']}
                data={reports}
                emptyMessage="No violation reports match your current filters."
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
                    <div className="flex items-center gap-2">
                      <span className="plate-chip">{r.vehiclePlate}</span>
                      <span className="text-xs text-slate-500">{r.vehicleType}</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{r.violationType}</p>
                      <p className="text-xs text-slate-500">{r.location} • {r.region?.name}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="text-xs text-slate-600">
                        {r.fine ? `${r.fine.fineNumber} (${formatCurrency(r.fine.amount)})` : r.status === 'rejected' ? 'Declined' : 'Awaiting review'}
                      </span>
                      <Button variant="outline" size="sm" onClick={() => openReportDetail(r._id)}>
                        <Eye size={13} /> Track
                      </Button>
                    </div>
                  </div>
                )}
                renderRow={(r) => (
                  <tr key={r._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="font-mono text-xs font-semibold text-slate-900 block">
                        {r.reportNumber}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {formatDateTime(r.incidentDate)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="plate-chip">{r.vehiclePlate}</span>
                      <span className="block text-[11px] text-slate-500 mt-1">{r.vehicleType}</span>
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <p className="text-sm font-medium text-slate-900 truncate">{r.violationType}</p>
                      <p className="text-xs text-slate-500 truncate">{r.location}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-700">
                      {r.region?.name}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs">
                      {r.fine ? (
                        <div>
                          <span className="font-mono font-semibold text-slate-900 block">
                            {r.fine.fineNumber}
                          </span>
                          <span className="text-slate-500">{formatCurrency(r.fine.amount)}</span>
                        </div>
                      ) : r.status === 'rejected' ? (
                        <span className="text-red-700">Declined</span>
                      ) : (
                        <span className="text-slate-400">Pending</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openReportDetail(r._id)}
                      >
                        <Eye size={13} />
                        Track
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
        isOpen={Boolean(selectedReport) || detailLoading}
        onClose={() => setSelectedReport(null)}
        title={selectedReport ? `Report ${selectedReport.reportNumber}` : 'Loading Report...'}
        subtitle={
          selectedReport
            ? `${selectedReport.region?.name} • Submitted ${formatDateTime(selectedReport.createdAt)}`
            : ''
        }
        size="xl"
      >
        {detailLoading ? (
          <Loader />
        ) : (
          selectedReport && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                <EvidenceViewer files={selectedReport.evidenceFiles} />
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Incident Description
                  </h4>
                  <p className="text-sm text-slate-800 leading-relaxed">
                    {selectedReport.description}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="border border-slate-200 rounded-lg p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Status</span>
                    <StatusBadge status={selectedReport.status} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Vehicle Plate</span>
                    <span className="plate-chip">{selectedReport.vehiclePlate}</span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-500">Location</span>
                    <span className="text-right font-medium text-slate-900 inline-flex items-center gap-1">
                      <MapPin size={12} /> {selectedReport.location}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Assigned Officer</span>
                    <span className="font-medium text-slate-900">
                      {selectedReport.assignedOfficer?.name || 'Regional Pool'}
                    </span>
                  </div>

                  {selectedReport.reviewNotes && (
                    <div className="pt-2 border-t border-slate-200">
                      <span className="text-slate-500 block mb-1">Officer Review Notes</span>
                      <p className="text-slate-800 bg-slate-50 p-2.5 rounded border border-slate-200">
                        {selectedReport.reviewNotes}
                      </p>
                    </div>
                  )}

                  {selectedReport.rejectionReason && (
                    <div className="pt-2 border-t border-slate-200">
                      <span className="text-red-700 font-semibold block mb-1">Rejection Reason</span>
                      <p className="text-red-800 bg-red-50 p-2.5 rounded border border-red-200">
                        {selectedReport.rejectionReason}
                      </p>
                    </div>
                  )}
                </div>

                <div className="border border-slate-200 rounded-lg p-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                    <Clock size={13} /> Status Timeline
                  </h4>
                  <ol className="space-y-3 border-l-2 border-slate-200 pl-3.5">
                    {(selectedReport.timeline || []).map((entry, idx) => (
                      <li key={idx} className="relative text-xs">
                        <p className="font-semibold text-slate-900">{entry.action}</p>
                        <p className="text-slate-600 mt-0.5">{entry.note}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {entry.actorName} • {formatDateTime(entry.timestamp)}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          )
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default MyReports;
