import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, FilePlus2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import Textarea from '../components/Textarea';
import Button from '../components/Button';
import { formatCurrency } from '../utils/formatters';

const IssueDirectFine = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [regions, setRegions] = useState([]);
  const [rules, setRules] = useState([]);
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [violationRuleId, setViolationRuleId] = useState('');
  const [regionId, setRegionId] = useState(user?.region?._id || '');
  const [amount, setAmount] = useState('');
  const [dueDays, setDueDays] = useState('15');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [issuedFine, setIssuedFine] = useState(null);

  useEffect(() => {
    Promise.all([api.get('/regions'), api.get('/violation-rules')]).then(([regRes, ruleRes]) => {
      setRegions(regRes.data.data || []);
      setRules(ruleRes.data.data || []);
    });
  }, []);

  const handleRuleChange = (id) => {
    setViolationRuleId(id);
    const rule = rules.find((r) => r._id === id);
    if (rule) setAmount(String(rule.baseFine));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post('/fines', {
        vehiclePlate,
        violationRuleId,
        regionId: user?.role === 'officer' ? user.region?._id : regionId,
        amount: Number(amount),
        dueDays: Number(dueDays),
        notes,
      });
      setIssuedFine(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to issue citation');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Issue Direct Roadside Citation
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Generate an official penalty notice directly for an observed traffic violation.
          </p>
        </div>

        {issuedFine ? (
          <Card>
            <div className="text-center py-6 space-y-4">
              <div className="h-12 w-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 size={24} />
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Citation {issuedFine.fineNumber} Issued
              </h2>
              <p className="text-sm text-slate-600">
                Plate <span className="plate-chip">{issuedFine.vehiclePlate}</span> •{' '}
                {formatCurrency(issuedFine.amount)} • {issuedFine.violationTitle}
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <Button variant="outline" onClick={() => navigate('/fines')}>
                  View Citations Ledger
                </Button>
                <Button
                  onClick={() => {
                    setIssuedFine(null);
                    setVehiclePlate('');
                    setNotes('');
                  }}
                >
                  Issue Another
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <Card>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3.5 py-2.5 rounded-lg">
                  {error}
                </div>
              )}

              {user?.role === 'officer' && user?.region ? (
                <div className="bg-civic-50 border border-civic-200 text-civic-900 text-xs px-3.5 py-2.5 rounded-lg">
                  Issuing under assigned region: <strong>{user.region.name}</strong> ({user.region.code})
                </div>
              ) : (
                <Select
                  label="Enforcement Region"
                  value={regionId}
                  onChange={(e) => setRegionId(e.target.value)}
                  options={regions.map((r) => ({ value: r._id, label: `${r.name} (${r.code})` }))}
                  required
                />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Vehicle License Plate"
                  value={vehiclePlate}
                  onChange={(e) => setVehiclePlate(e.target.value)}
                  placeholder="MH12AB4821"
                  inputClassName="font-mono uppercase"
                  required
                />
                <Select
                  label="Statutory Offense"
                  value={violationRuleId}
                  onChange={(e) => handleRuleChange(e.target.value)}
                  options={rules.map((r) => ({
                    value: r._id,
                    label: `${r.code} — ${r.title} ($${r.baseFine})`,
                  }))}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Fine Amount ($)"
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  inputClassName="font-mono"
                  required
                />
                <Input
                  label="Due Term (Days)"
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
                label="Officer Observation Notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Street location, speed reading, or roadside observation..."
              />

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={submitting}>
                  <FilePlus2 size={15} />
                  {submitting ? 'Issuing...' : 'Issue Official Citation'}
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default IssueDirectFine;
