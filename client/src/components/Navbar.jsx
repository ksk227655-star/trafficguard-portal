import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LogOut,
  Menu,
  ShieldCheck,
  MapPin,
  User as UserIcon,
  LayoutDashboard,
  LockKeyhole,
} from 'lucide-react';
import Button from './Button';

const Navbar = ({ onToggleSidebar, showPublicNav = false }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabels = {
    citizen: 'Citizen Account',
    officer: 'Traffic Officer',
    supervisor: 'Supervisor',
    finance: 'Finance Officer',
    admin: 'System Administrator',
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium px-3 py-1.5 rounded-md whitespace-nowrap transition-colors ${
      isActive
        ? 'text-civic-800 bg-civic-50 font-semibold'
        : 'text-slate-600 hover:text-civic-800 hover:bg-slate-100/80'
    }`;

  return (
    <div className="sticky top-0 z-40 no-print">
      {showPublicNav && (
        <div className="bg-civic-900 text-slate-200 px-4 sm:px-6 py-1.5 text-[11px] border-b border-slate-800">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 truncate">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
              <span className="truncate">
                Municipal Traffic Compliance & Citation Registry
              </span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-slate-300 shrink-0">
              <LockKeyhole size={11} />
              TLS / JWT Protected Portal
            </span>
          </div>
        </div>
      )}

      <header className="bg-white/95 backdrop-blur-sm border-b border-slate-200 px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        <div className="flex items-center gap-4 lg:gap-7 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {user && !showPublicNav && onToggleSidebar && (
              <button
                onClick={onToggleSidebar}
                className="lg:hidden text-slate-600 hover:text-slate-900 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                aria-label="Toggle navigation"
              >
                <Menu size={20} />
              </button>
            )}

            <Link to="/" className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg bg-civic-800 text-white flex items-center justify-center shadow-xs shrink-0">
                <ShieldCheck size={19} strokeWidth={2.1} />
              </div>
              <div className="leading-tight truncate">
                <span className="font-display font-bold text-sm sm:text-base text-slate-900 tracking-tight block truncate">
                  TrafficGuard
                </span>
                <span className="text-[11px] text-slate-500 font-medium hidden sm:block">
                  Traffic Compliance & Citation Portal
                </span>
              </div>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/lookup" className={navLinkClass}>
              Citation Lookup
            </NavLink>
            {user && !showPublicNav && (
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              {user.role === 'officer' && user.region && (
                <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-civic-50 border border-civic-200 text-civic-800 text-xs font-medium">
                  <MapPin size={13} />
                  <span>{user.region.name}</span>
                  <span className="font-mono text-[11px] text-civic-600">
                    ({user.region.code})
                  </span>
                </div>
              )}

              {showPublicNav && (
                <Link to="/dashboard">
                  <Button size="sm">
                    <LayoutDashboard size={14} />
                    Dashboard
                  </Button>
                </Link>
              )}

              <Link
                to="/profile"
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <div className="h-8 w-8 rounded-full bg-civic-50 border border-civic-200 flex items-center justify-center text-civic-800 font-semibold text-xs">
                  {user.name ? user.name[0].toUpperCase() : <UserIcon size={15} />}
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <p className="text-xs font-semibold text-slate-900">{user.name}</p>
                  <p className="text-[11px] text-slate-500">{roleLabels[user.role] || user.role}</p>
                </div>
              </Link>

              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="text-slate-600"
              >
                <LogOut size={14} />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                to="/lookup"
                className="md:hidden text-xs font-medium text-slate-600 hover:text-civic-800 px-1.5 py-1"
              >
                Lookup
              </Link>
              <Link
                to="/admin/login"
                className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-civic-800 px-2 py-1.5"
              >
                <LockKeyhole size={12} />
                Admin
              </Link>
              <Link to="/login">
                <Button variant="outline" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Register</Button>
              </Link>
            </div>
          )}
        </div>
      </header>
    </div>
  );
};

export default Navbar;
