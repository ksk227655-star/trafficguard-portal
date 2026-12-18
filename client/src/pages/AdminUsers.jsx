import React, { useEffect, useState, useCallback } from 'react';
import { UserPlus, Settings2 } from 'lucide-react';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Table from '../components/Table';
import Button from '../components/Button';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import Loader from '../components/Loader';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [error, setError] = useState('');

  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'officer',
    regionId: '',
    badgeNumber: '',
    phone: '',
  });

  const [editForm, setEditForm] = useState({
    role: 'officer',
    regionId: '',
    badgeNumber: '',
    isActive: true,
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users', {
        params: { role: roleFilter, search },
      });
      setUsers(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    api.get('/regions').then((res) => setRegions(res.data.data || [])).catch(() => {});
  }, []);

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/admin/users', staffForm);
      setCreateOpen(false);
      setStaffForm({
        name: '',
        email: '',
        password: '',
        role: 'officer',
        regionId: '',
        badgeNumber: '',
        phone: '',
      });
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create staff account');
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.patch(`/admin/users/${editUser._id}`, editForm);
      setEditUser(null);
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update assignment');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
              Officers, Citizens & Region Assignments
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Onboard regional traffic officers and manage role-based portal access.
            </p>
          </div>
          <Button size="sm" onClick={() => { setError(''); setCreateOpen(true); }}>
            <UserPlus size={15} />
            Onboard Officer / Admin
          </Button>
        </div>

        <Card>
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <SearchBar
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, or badge #..."
              className="flex-1"
            />
            <div className="w-full sm:w-48">
              <Select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                placeholder={null}
                options={[
                  { value: 'all', label: 'All Roles' },
                  { value: 'officer', label: 'Traffic Officers' },
                  { value: 'supervisor', label: 'Supervisors' },
                  { value: 'finance', label: 'Finance Staff' },
                  { value: 'citizen', label: 'Citizens' },
                  { value: 'admin', label: 'Administrators' },
                ]}
              />
            </div>
          </div>

          {loading ? (
            <Loader label="Loading accounts..." />
          ) : (
            <Table
              headers={['Name & Email', 'Role', 'Assigned Region / Plates', 'Badge', 'Status', '']}
              data={users}
              renderMobileCard={(u) => (
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{u.name}</p>
                      <p className="text-xs text-slate-500 truncate">{u.email}</p>
                    </div>
                    <Badge variant={u.isActive ? 'success' : 'danger'}>
                      {u.isActive ? 'Active' : 'Disabled'}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Badge
                      variant={
                        u.role === 'admin' ? 'primary' : u.role === 'officer' ? 'info' : 'secondary'
                      }
                      className="capitalize"
                    >
                      {u.role}
                    </Badge>
                    {u.badgeNumber && <span className="font-mono text-slate-600">{u.badgeNumber}</span>}
                    {u.region && (
                      <span className="text-slate-600">
                        {u.region.name} ({u.region.code})
                      </span>
                    )}
                  </div>
                  <div className="flex justify-end pt-2 border-t border-slate-100">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setError('');
                        setEditUser(u);
                        setEditForm({
                          role: u.role,
                          regionId: u.region?._id || '',
                          badgeNumber: u.badgeNumber || '',
                          isActive: u.isActive,
                        });
                      }}
                    >
                      <Settings2 size={13} />
                      Configure
                    </Button>
                  </div>
                </div>
              )}
              renderRow={(u) => (
                <tr key={u._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <p className="text-sm font-semibold text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge
                      variant={
                        u.role === 'admin' ? 'primary' : u.role === 'officer' ? 'info' : 'secondary'
                      }
                      className="capitalize"
                    >
                      {u.role}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-700">
                    {u.region ? (
                      <span>
                        {u.region.name} <span className="font-mono text-slate-500">({u.region.code})</span>
                      </span>
                    ) : u.vehiclePlates?.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {u.vehiclePlates.map((p) => (
                          <span key={p} className="plate-chip text-[10px]">{p}</span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-700">
                    {u.badgeNumber || '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={u.isActive ? 'success' : 'danger'}>
                      {u.isActive ? 'Active' : 'Disabled'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setError('');
                        setEditUser(u);
                        setEditForm({
                          role: u.role,
                          regionId: u.region?._id || '',
                          badgeNumber: u.badgeNumber || '',
                          isActive: u.isActive,
                        });
                      }}
                    >
                      <Settings2 size={13} />
                      Configure
                    </Button>
                  </td>
                </tr>
              )}
            />
          )}
        </Card>
      </div>

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Onboard Traffic Officer or Administrator"
      >
        <form onSubmit={handleCreateStaff} className="space-y-4">
          {error && <div className="text-xs text-red-700 bg-red-50 p-2.5 rounded">{error}</div>}
          <Input
            label="Full Name"
            value={staffForm.name}
            onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Email"
              type="email"
              value={staffForm.email}
              onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
              required
            />
            <Input
              label="Initial Password"
              type="password"
              value={staffForm.password}
              onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Role"
              value={staffForm.role}
              onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
              placeholder={null}
              options={[
                { value: 'officer', label: 'Traffic Officer' },
                { value: 'supervisor', label: 'Supervisor' },
                { value: 'finance', label: 'Finance Staff' },
                { value: 'admin', label: 'Administrator' },
              ]}
            />
            <Input
              label="Badge Number"
              value={staffForm.badgeNumber}
              onChange={(e) => setStaffForm({ ...staffForm, badgeNumber: e.target.value })}
              placeholder="TG-OFF-512"
              inputClassName="font-mono uppercase"
            />
          </div>
          {staffForm.role === 'officer' && (
            <Select
              label="Assigned Region"
              value={staffForm.regionId}
              onChange={(e) => setStaffForm({ ...staffForm, regionId: e.target.value })}
              options={regions.map((r) => ({ value: r._id, label: `${r.name} (${r.code})` }))}
              required
            />
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit">Create Account</Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(editUser)}
        onClose={() => setEditUser(null)}
        title={`Configure ${editUser?.name}`}
      >
        <form onSubmit={handleUpdateUser} className="space-y-4">
          {error && <div className="text-xs text-red-700 bg-red-50 p-2.5 rounded">{error}</div>}
          <Select
            label="Role"
            value={editForm.role}
            onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
            placeholder={null}
            options={[
              { value: 'citizen', label: 'Citizen' },
              { value: 'officer', label: 'Traffic Officer' },
              { value: 'supervisor', label: 'Supervisor' },
              { value: 'finance', label: 'Finance Staff' },
              { value: 'admin', label: 'Administrator' },
            ]}
          />
          <Select
            label="Assigned Region"
            value={editForm.regionId}
            onChange={(e) => setEditForm({ ...editForm, regionId: e.target.value })}
            placeholder="No region assigned"
            options={regions.map((r) => ({ value: r._id, label: `${r.name} (${r.code})` }))}
          />
          <Input
            label="Badge Number"
            value={editForm.badgeNumber}
            onChange={(e) => setEditForm({ ...editForm, badgeNumber: e.target.value })}
            inputClassName="font-mono uppercase"
          />
          <Select
            label="Account Status"
            value={editForm.isActive ? 'true' : 'false'}
            onChange={(e) => setEditForm({ ...editForm, isActive: e.target.value === 'true' })}
            placeholder={null}
            options={[
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Deactivated' },
            ]}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditUser(null)}>Cancel</Button>
            <Button type="submit">Save Configuration</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default AdminUsers;
