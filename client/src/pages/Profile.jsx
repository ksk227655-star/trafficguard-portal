import React, { useState } from 'react';
import { CheckCircle2, MapPin, Shield } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import { formatDate } from '../utils/formatters';

const Profile = () => {
  const { user, refreshProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [platesText, setPlatesText] = useState((user?.vehiclePlates || []).join(', '));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await api.put('/auth/profile', {
        name,
        phone,
        vehiclePlates: platesText,
      });
      await refreshProfile();
      setMessage('Profile and registered vehicle plates updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Account & Vehicle Registry
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Manage your contact information and linked vehicle registration plates.
          </p>
        </div>

        <Card>
          <div className="flex items-center gap-4 pb-5 border-b border-slate-200 mb-5">
            <div className="h-14 w-14 rounded-full bg-civic-800 text-white flex items-center justify-center font-display text-xl font-bold">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">{user?.name}</h2>
              <p className="text-xs text-slate-500">{user?.email}</p>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-civic-50 border border-civic-200 text-civic-800 text-[11px] font-semibold uppercase">
                  <Shield size={11} />
                  {user?.role}
                </span>
                {user?.region && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium">
                    <MapPin size={11} />
                    {user.region.name} ({user.region.code})
                  </span>
                )}
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            {message && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs px-3.5 py-2.5 rounded-lg flex items-center gap-2">
                <CheckCircle2 size={15} />
                {message}
              </div>
            )}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3.5 py-2.5 rounded-lg">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1-555-0199"
              />
            </div>

            {user?.role === 'citizen' && (
              <Input
                label="Registered Vehicle Plate Numbers"
                value={platesText}
                onChange={(e) => setPlatesText(e.target.value)}
                placeholder="MH12AB4821, KA05MN9012"
                hint="Separate multiple plates with commas. Matching citations will appear automatically under My Fines."
                inputClassName="font-mono uppercase"
              />
            )}

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
              <span>Account created {formatDate(user?.createdAt)}</span>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
