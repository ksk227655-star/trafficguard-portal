import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ShieldAlert, LockKeyhole, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';

const AdminLogin = () => {
  const { user, adminLogin } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    accessKey: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user?.role === 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password || !formData.accessKey) {
      setError('Administrator email, password, and security access key are all required.');
      return;
    }

    setIsSubmitting(true);
    const result = await adminLogin(
      formData.email.trim(),
      formData.password,
      formData.accessKey.trim()
    );
    setIsSubmitting(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F1E30] text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 px-4 sm:px-6 h-16 flex items-center justify-between bg-[#0B1726]">
        <Link to="/" className="flex items-center gap-2.5 text-white">
          <div className="h-9 w-9 rounded-lg bg-civic-700 border border-civic-600 flex items-center justify-center">
            <LockKeyhole size={18} />
          </div>
          <div className="leading-tight">
            <span className="font-display font-bold text-base block">TrafficGuard Admin</span>
            <span className="text-[11px] text-slate-400 block">Restricted Governance Gateway</span>
          </div>
        </Link>

        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-300 hover:text-white"
        >
          <ArrowLeft size={14} />
          <span>Citizen / Officer Portal</span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md bg-white text-slate-900 rounded-xl border border-slate-200 shadow-panel overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-5 flex items-start gap-3">
            <div className="h-10 w-10 rounded-lg bg-red-50 border border-red-200 text-red-700 flex items-center justify-center shrink-0">
              <ShieldAlert size={20} />
            </div>
            <div>
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-red-700">
                Authorized Personnel Only
              </span>
              <h1 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                Administrator Sign In
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Requires verified administrator credentials and an active portal security key.
              </p>
            </div>
          </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {user && user.role !== 'admin' && (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs px-3.5 py-2.5 rounded-lg">
                Currently signed in as <strong>{user.name}</strong> ({user.role}). Authenticating
                below will switch to an Administrator session.
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3.5 py-2.5 rounded-lg">
                {error}
              </div>
            )}

            <Input
              label="Administrator Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="admin@trafficguard.gov"
              autoComplete="username"
              required
            />

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter administrator password"
                  autoComplete="current-password"
                  required
                  className="w-full bg-white border border-slate-300 focus:ring-civic-700 focus:border-civic-700 text-slate-900 placeholder-slate-400 rounded-lg pl-3.5 pr-10 py-2 text-sm focus:outline-none focus:ring-2 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Administrator Security Access Key <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  name="accessKey"
                  value={formData.accessKey}
                  onChange={handleChange}
                  placeholder="Enter issued admin security key"
                  autoComplete="off"
                  required
                  className="w-full bg-white border border-slate-300 focus:ring-civic-700 focus:border-civic-700 text-slate-900 placeholder-slate-400 rounded-lg pl-3.5 pr-10 py-2 text-sm font-mono focus:outline-none focus:ring-2 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                  aria-label={showKey ? 'Hide access key' : 'Show access key'}
                >
                  {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <span className="text-[11px] text-slate-500 mt-1 block">
                Failed attempts are logged and locked after 5 tries.
              </span>
            </div>

            <Button type="submit" className="w-full py-2.5" disabled={isSubmitting}>
              {isSubmitting ? 'Verifying Clearance...' : 'Authenticate Administrator'}
            </Button>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
              <Link to="/" className="hover:text-civic-800 hover:underline">
                Return to Home
              </Link>
              <Link to="/login" className="hover:text-civic-800 hover:underline">
                Standard Portal Login
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default AdminLogin;
