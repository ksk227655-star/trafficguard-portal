import React, { useEffect, useState } from 'react';
import { Plus, MapPin, Gavel } from 'lucide-react';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Select from '../components/Select';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import { formatCurrency } from '../utils/formatters';

const CATEGORIES = [
  'Signal & Signage',
  'Speeding',
  'Safety Gear',
  'Parking & Obstruction',
  'Reckless Driving',
  'Documentation',
];

const AdminRegions = () => {
  const [regions, setRegions] = useState([]);
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [regionModal, setRegionModal] = useState(false);
  const [ruleModal, setRuleModal] = useState(false);
  const [error, setError] = useState('');

  const [regForm, setRegForm] = useState({
    name: '',
    code: '',
    city: 'Metro City',
    zones: '',
    contactEmail: '',
  });

  const [ruleForm, setRuleForm] = useState({
    code: '',
    title: '',
    category: CATEGORIES[0],
    baseFine: '100',
    demeritPoints: '2',
    severity: 'medium',
    description: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [regRes, ruleRes] = await Promise.all([
        api.get('/regions', { params: { includeInactive: true } }),
        api.get('/violation-rules', { params: { includeInactive: true } }),
      ]);
      setRegions(regRes.data.data || []);
      setRules(ruleRes.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateRegion = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/regions', regForm);
      setRegionModal(false);
      setRegForm({ name: '', code: '', city: 'Metro City', zones: '', contactEmail: '' });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to add region');
    }
  };

  const handleCreateRule = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/violation-rules', ruleForm);
      setRuleModal(false);
      setRuleForm({
        code: '',
        title: '',
        category: CATEGORIES[0],
        baseFine: '100',
        demeritPoints: '2',
        severity: 'medium',
        description: '',
      });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to add violation rule');
    }
  };

  const toggleRegionActive = async (reg) => {
    await api.put(`/regions/${reg._id}`, { isActive: !reg.isActive });
    loadData();
  };

  const toggleRuleActive = async (rule) => {
    await api.put(`/violation-rules/${rule._id}`, { isActive: !rule.isActive });
    loadData();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Enforcement Regions & Fee Schedule
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Configure municipal jurisdictions and statutory penalty amounts.
          </p>
        </div>

        {loading ? (
          <Loader label="Loading jurisdictions and rules..." />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card
              title="Enforcement Regions"
              subtitle="Jurisdictions used for routing citizen reports"
              action={
                <Button size="sm" onClick={() => { setError(''); setRegionModal(true); }}>
                  <Plus size={14} /> Add Region
                </Button>
              }
            >
              <div className="divide-y divide-slate-100">
                {regions.map((r) => (
                  <div key={r._id} className="py-3.5 flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-civic-700" />
                        <span className="text-sm font-semibold text-slate-900">{r.name}</span>
                        <span className="font-mono text-xs text-slate-500">({r.code})</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {r.officerCount} active officer(s) • {r.zones?.join(', ') || r.city}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleRegionActive(r)}
                    >
                      {r.isActive ? 'Active' : 'Inactive'}
                    </Button>
                  </div>
                ))}
              </div>
            </Card>

            <Card
              title="Statutory Violation Schedule"
              subtitle="Standard fines & demerit points"
              action={
                <Button size="sm" onClick={() => { setError(''); setRuleModal(true); }}>
                  <Plus size={14} /> Add Rule
                </Button>
              }
            >
              <div className="divide-y divide-slate-100">
                {rules.map((rule) => (
                  <div key={rule._id} className="py-3.5 flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Gavel size={14} className="text-civic-700" />
                        <span className="font-mono text-xs font-semibold text-civic-800">
                          {rule.code}
                        </span>
                        <span className="text-sm font-semibold text-slate-900">{rule.title}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-800">
                          {formatCurrency(rule.baseFine)}
                        </span>
                        <span>• {rule.demeritPoints} pts</span>
                        <StatusBadge status={rule.severity} />
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleRuleActive(rule)}
                    >
                      {rule.isActive ? 'Enabled' : 'Disabled'}
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>

      <Modal
        isOpen={regionModal}
        onClose={() => setRegionModal(false)}
        title="Add Enforcement Region"
      >
        <form onSubmit={handleCreateRegion} className="space-y-4">
          {error && <div className="text-xs text-red-700 bg-red-50 p-2.5 rounded">{error}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Region Name"
              value={regForm.name}
              onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
              placeholder="Midtown Corridor"
              required
            />
            <Input
              label="Region Code"
              value={regForm.code}
              onChange={(e) => setRegForm({ ...regForm, code: e.target.value })}
              placeholder="MTC-06"
              inputClassName="font-mono uppercase"
              required
            />
          </div>
          <Input
            label="City / Municipality"
            value={regForm.city}
            onChange={(e) => setRegForm({ ...regForm, city: e.target.value })}
            required
          />
          <Input
            label="Covered Zones (Comma-separated)"
            value={regForm.zones}
            onChange={(e) => setRegForm({ ...regForm, zones: e.target.value })}
            placeholder="Main St, Park Plaza, Ring Rd"
          />
          <Input
            label="Dispatch Email"
            type="email"
            value={regForm.contactEmail}
            onChange={(e) => setRegForm({ ...regForm, contactEmail: e.target.value })}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRegionModal(false)}>Cancel</Button>
            <Button type="submit">Save Region</Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={ruleModal}
        onClose={() => setRuleModal(false)}
        title="Add Statutory Violation Rule"
      >
        <form onSubmit={handleCreateRule} className="space-y-4">
          {error && <div className="text-xs text-red-700 bg-red-50 p-2.5 rounded">{error}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Rule Code"
              value={ruleForm.code}
              onChange={(e) => setRuleForm({ ...ruleForm, code: e.target.value })}
              placeholder="V-108"
              inputClassName="font-mono uppercase"
              required
            />
            <Select
              label="Category"
              value={ruleForm.category}
              onChange={(e) => setRuleForm({ ...ruleForm, category: e.target.value })}
              placeholder={null}
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
          </div>
          <Input
            label="Violation Title"
            value={ruleForm.title}
            onChange={(e) => setRuleForm({ ...ruleForm, title: e.target.value })}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Base Fine ($)"
              type="number"
              value={ruleForm.baseFine}
              onChange={(e) => setRuleForm({ ...ruleForm, baseFine: e.target.value })}
              required
            />
            <Input
              label="Demerit Pts"
              type="number"
              value={ruleForm.demeritPoints}
              onChange={(e) => setRuleForm({ ...ruleForm, demeritPoints: e.target.value })}
            />
            <Select
              label="Severity"
              value={ruleForm.severity}
              onChange={(e) => setRuleForm({ ...ruleForm, severity: e.target.value })}
              placeholder={null}
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
                { value: 'critical', label: 'Critical' },
              ]}
            />
          </div>
          <Input
            label="Short Description"
            value={ruleForm.description}
            onChange={(e) => setRuleForm({ ...ruleForm, description: e.target.value })}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRuleModal(false)}>Cancel</Button>
            <Button type="submit">Add Rule</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default AdminRegions;
