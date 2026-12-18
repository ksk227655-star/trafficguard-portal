import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, X, Film, Image as ImageIcon, CheckCircle2, Info } from 'lucide-react';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import Textarea from '../components/Textarea';
import Button from '../components/Button';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency } from '../utils/formatters';

const VEHICLE_TYPES = [
  'Car / Sedan',
  'Motorcycle / Two-Wheeler',
  'SUV / Pickup',
  'Commercial Truck',
  'Bus / Transit',
  'Auto / Taxi',
];

const ReportViolation = () => {
  const navigate = useNavigate();
  const [regions, setRegions] = useState([]);
  const [rules, setRules] = useState([]);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successReport, setSuccessReport] = useState(null);

  const defaultLocalDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };

  const [form, setForm] = useState({
    regionId: '',
    violationRuleId: '',
    vehiclePlate: '',
    vehicleType: 'Car / Sedan',
    location: '',
    incidentDate: defaultLocalDateTime(),
    description: '',
  });

  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [regRes, ruleRes] = await Promise.all([
          api.get('/regions'),
          api.get('/violation-rules'),
        ]);
        setRegions(regRes.data.data || []);
        setRules(ruleRes.data.data || []);
      } catch (err) {
        setError('Unable to load regions and statutory violation categories.');
      }
    };
    loadMetadata();
  }, []);

  useEffect(() => {
    return () => {
      previews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [previews]);

  const selectedRegion = regions.find((r) => r._id === form.regionId);
  const selectedRule = rules.find((r) => r._id === form.violationRuleId);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleFileAdd = (selectedList) => {
    const incoming = Array.from(selectedList || []);
    if (!incoming.length) return;

    const combined = [...files, ...incoming].slice(0, 4);
    const nextPreviews = combined.map((file) => ({
      name: file.name,
      size: file.size,
      isVideo: file.type.startsWith('video/'),
      url: URL.createObjectURL(file),
    }));

    previews.forEach((p) => URL.revokeObjectURL(p.url));
    setFiles(combined);
    setPreviews(nextPreviews);
    if (error) setError('');
  };

  const removeFile = (index) => {
    URL.revokeObjectURL(previews[index]?.url);
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (files.length === 0) {
      setError('Attach at least one photo or video evidence file before submitting.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const payload = new FormData();
      Object.entries(form).forEach(([key, val]) => payload.append(key, val));
      files.forEach((f) => payload.append('evidence', f));

      const res = await api.post('/reports', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccessReport(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit violation report.');
    } finally {
      setSubmitting(false);
    }
  };

  if (successReport) {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto">
          <Card>
            <div className="text-center py-6 space-y-4">
              <div className="h-12 w-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 size={26} />
              </div>
              <div>
                <span className="font-mono text-xs font-semibold text-civic-700 uppercase tracking-wider">
                  Submission Confirmed
                </span>
                <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
                  Report {successReport.reportNumber} Queued
                </h1>
                <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
                  Your evidence has been routed to{' '}
                  <strong>{successReport.region?.name}</strong> for officer verification.
                  {successReport.assignedOfficer &&
                    ` Assigned to ${successReport.assignedOfficer.name}.`}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-left text-xs space-y-2 max-w-md mx-auto">
                <div className="flex justify-between">
                  <span className="text-slate-500">Vehicle Plate</span>
                  <span className="plate-chip">{successReport.vehiclePlate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Offense</span>
                  <span className="font-medium text-slate-900">{successReport.violationType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Current Status</span>
                  <StatusBadge status={successReport.status} />
                </div>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <Button variant="outline" onClick={() => navigate('/reports')}>
                  Track My Reports
                </Button>
                <Button
                  onClick={() => {
                    setSuccessReport(null);
                    setFiles([]);
                    setPreviews([]);
                    setForm((prev) => ({ ...prev, vehiclePlate: '', location: '', description: '' }));
                  }}
                >
                  Submit Another Report
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Report a Traffic Violation
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Attach clear photo or video evidence. Reports are routed automatically to traffic officers
            in the selected jurisdiction.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <Card title="Incident & Vehicle Details">
              <div className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-4 py-3 rounded-lg">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="Enforcement Region"
                    name="regionId"
                    value={form.regionId}
                    onChange={handleChange}
                    required
                    placeholder="Select region..."
                    options={regions.map((r) => ({
                      value: r._id,
                      label: `${r.name} (${r.code})`,
                    }))}
                  />

                  <Select
                    label="Violation Category"
                    name="violationRuleId"
                    value={form.violationRuleId}
                    onChange={handleChange}
                    required
                    placeholder="Select offense type..."
                    options={rules.map((r) => ({
                      value: r._id,
                      label: `${r.code} — ${r.title}`,
                    }))}
                  />
                </div>

                {selectedRegion?.zones?.length > 0 && (
                  <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 flex items-start gap-2">
                    <Info size={14} className="text-civic-700 shrink-0 mt-0.5" />
                    <span>
                      <strong>Covered corridors:</strong> {selectedRegion.zones.join(', ')}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Vehicle License Plate"
                    name="vehiclePlate"
                    value={form.vehiclePlate}
                    onChange={handleChange}
                    placeholder="e.g. MH12AB4821"
                    inputClassName="font-mono uppercase"
                    required
                  />

                  <Select
                    label="Vehicle Type"
                    name="vehicleType"
                    value={form.vehicleType}
                    onChange={handleChange}
                    placeholder={null}
                    options={VEHICLE_TYPES.map((t) => ({ value: t, label: t }))}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Street / Intersection Location"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="5th Ave & Market St Northbound"
                    required
                  />
                  <Input
                    label="Incident Date & Time"
                    type="datetime-local"
                    name="incidentDate"
                    value={form.incidentDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <Textarea
                  label="Incident Summary"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe the traffic violation, lane direction, signal state, and any identifying details..."
                  required
                />
              </div>
            </Card>

            <Card
              title="Photo & Video Evidence"
              subtitle="Upload up to 4 files (JPG, PNG, WEBP, MP4, WEBM, MOV — max 25 MB each)"
            >
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-civic-700 rounded-xl p-6 bg-slate-50/70 hover:bg-civic-50/30 cursor-pointer transition-colors">
                <UploadCloud size={28} className="text-civic-700 mb-2" />
                <span className="text-sm font-semibold text-slate-800">
                  Click to select photo or video files
                </span>
                <span className="text-xs text-slate-500 mt-1">
                  Clear license plate visibility speeds up officer verification
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                  className="hidden"
                  onChange={(e) => handleFileAdd(e.target.files)}
                />
              </label>

              {previews.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                  {previews.map((item, idx) => (
                    <div
                      key={idx}
                      className="relative rounded-lg border border-slate-200 overflow-hidden bg-slate-900"
                    >
                      {item.isVideo ? (
                        <video src={item.url} controls className="w-full h-40 object-cover" />
                      ) : (
                        <img src={item.url} alt={item.name} className="w-full h-40 object-cover" />
                      )}
                      <button
                        type="button"
                        onClick={() => removeFile(idx)}
                        className="absolute top-2 right-2 h-7 w-7 rounded-full bg-slate-900/80 text-white hover:bg-red-700 flex items-center justify-center"
                        title="Remove file"
                      >
                        <X size={14} />
                      </button>
                      <div className="px-3 py-1.5 bg-white border-t border-slate-200 flex items-center gap-2 text-xs text-slate-700">
                        {item.isVideo ? <Film size={13} /> : <ImageIcon size={13} />}
                        <span className="truncate font-mono text-[11px]">{item.name}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <Card title="Statutory Fee Reference">
              {selectedRule ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-civic-800 bg-civic-50 px-2 py-0.5 rounded">
                      {selectedRule.code}
                    </span>
                    <StatusBadge status={selectedRule.severity} />
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900">{selectedRule.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedRule.description}
                  </p>
                  <div className="border-t border-slate-200 pt-3 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Standard Fine</span>
                    <span className="font-mono font-bold text-base text-slate-900">
                      {formatCurrency(selectedRule.baseFine)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Demerit Points</span>
                    <span className="font-mono font-semibold text-slate-800">
                      {selectedRule.demeritPoints} pts
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 leading-relaxed">
                  Select a violation category to inspect the standard municipal penalty schedule and
                  demerit points.
                </p>
              )}
            </Card>

            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-card space-y-3">
              <h4 className="font-display text-sm font-semibold text-slate-900">
                Verification Checklist
              </h4>
              <ul className="text-xs text-slate-600 space-y-2 list-disc pl-4">
                <li>Ensure the license plate is readable in at least one frame.</li>
                <li>Match the incident region accurately so the right district officer reviews it.</li>
                <li>False or doctored submissions will be rejected and logged.</li>
              </ul>
              <Button type="submit" className="w-full py-2.5 mt-2" disabled={submitting}>
                {submitting ? 'Uploading Evidence...' : 'Submit Violation Report'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default ReportViolation;
