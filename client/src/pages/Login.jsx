import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  ArrowRight,
  CheckCircle2,
  LockKeyhole,
  Users,
  BadgeCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import Footer from '../components/Footer';

const Login = () => {
  const [portal, setPortal] = useState('citizen');
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handlePortalSwitch = (nextPortal) => {
    setPortal(nextPortal);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Enter both email address and password.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(formData.email, formData.password, portal);
    setIsSubmitting(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F8] flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-civic-800 text-white flex items-center justify-center">
            <ShieldCheck size={20} />
          </div>
          <div>
            <span className="font-display font-bold text-base text-slate-900 block leading-tight">
              TrafficGuard
            </span>
            <span className="text-[11px] text-slate-500 hidden sm:block leading-tight">
              Municipal Traffic Compliance
            </span>
          </div>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/lookup"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-civic-800 hover:underline"
          >
            <Search size={15} />
            <span className="hidden sm:inline">Citation Lookup</span>
          </Link>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-civic-800 px-2.5 py-1.5 rounded-md border border-slate-200 bg-slate-50"
          >
            <LockKeyhole size={13} />
            <span>Admin Portal</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 bg-civic-grid flex items-center">
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-panel overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Left Civic Info Panel */}
            <div className="lg:col-span-5 bg-civic-900 bg-navy-grid text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-amber-300 text-[11px] font-mono font-semibold uppercase">
                  Role-Protected Sign In
                </span>
                <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                  TrafficGuard Portal Access
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Citizens and regional enforcement officers authenticate through isolated portal
                  lanes. Administrators sign in via the dedicated Admin Security Gate.
                </p>
              </div>

              <ul className="space-y-3 text-xs text-slate-200 border-t border-white/10 pt-5">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>JWT role-bound sessions with automatic timeout & revocation</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>Automatic account lockout after 5 failed sign-in attempts</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span>Instant vehicle plate linkage for fine tracking & receipts</span>
                </li>
              </ul>
            </div>

            {/* Right Sign-In Form */}
            <div className="lg:col-span-7 p-6 sm:p-8">
              <div className="mb-5">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Sign in to your workspace
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Select your portal lane before entering credentials.
                </p>
              </div>

              {/* Portal Lane Selector */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg mb-5">
                <button
                  type="button"
                  onClick={() => handlePortalSwitch('citizen')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold transition-colors ${
                    portal === 'citizen'
                      ? 'bg-white text-civic-800 shadow-card'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users size={14} />
                  Citizen Login
                </button>
                <button
                  type="button"
                  onClick={() => handlePortalSwitch('officer')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold transition-colors ${
                    portal === 'officer'
                      ? 'bg-white text-civic-800 shadow-card'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BadgeCheck size={14} />
                  Officer / Staff
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3.5 py-2.5 rounded-lg space-y-2">
                    <p>{error}</p>
                    {error.includes('/admin/login') && (
                      <Link
                        to="/admin/login"
                        className="inline-flex items-center gap-1 font-semibold text-red-900 underline"
                      >
                        <LockKeyhole size={12} />
                        Open Admin Security Gate
                      </Link>
                    )}
                  </div>
                )}

                <Input
                  label={portal === 'officer' ? 'Official Staff Email' : 'Email Address'}
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={portal === 'officer' ? 'officer@trafficguard.gov' : 'name@domain.com'}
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
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                      className="w-full bg-white border border-slate-300 focus:ring-civic-700 focus:border-civic-700 text-slate-900 placeholder-slate-400 rounded-lg pl-3.5 pr-10 py-2 text-sm focus:outline-none focus:ring-2 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <Button type="submit" className="w-full py-2.5" disabled={isSubmitting}>
                  {isSubmitting
                    ? 'Verifying Credentials...'
                    : portal === 'officer'
                      ? 'Sign In to Officer Desk'
                      : 'Sign In to Citizen Portal'}
                  {!isSubmitting && <ArrowRight size={15} />}
                </Button>
              </form>

              {portal === 'citizen' ? (
                <p className="text-center text-xs text-slate-600 mt-5">
                  New citizen user?{' '}
                  <Link to="/register" className="font-semibold text-civic-800 hover:underline">
                    Create a citizen account
                  </Link>
                </p>
              ) : (
                <p className="text-center text-xs text-slate-500 mt-5">
                  Officer accounts are provisioned exclusively by municipal administrators.
                </p>
              )}

              <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span>System Administrator?</span>
                <Link
                  to="/admin/login"
                  className="font-semibold text-civic-800 hover:underline inline-flex items-center gap-1"
                >
                  <LockKeyhole size={12} />
                  Admin Security Gate
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Login;
