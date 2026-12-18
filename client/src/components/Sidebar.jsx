import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home as HomeIcon,
  LayoutDashboard,
  Camera,
  FileText,
  Receipt,
  Scale,
  Search,
  User,
  ClipboardCheck,
  FilePlus2,
  Map,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  const citizenLinks = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Report Violation', path: '/report-violation', icon: Camera },
    { name: 'My Reports', path: '/reports', icon: FileText },
    { name: 'My Fines & Payments', path: '/fines', icon: Receipt },
    { name: 'Disputes & Refunds', path: '/disputes', icon: Scale },
    { name: 'Check Any Citation', path: '/lookup', icon: Search },
    { name: 'Profile & Vehicles', path: '/profile', icon: User },
  ];

  const officerLinks = [
    { name: 'Region Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Verification Queue', path: '/officer/queue', icon: ClipboardCheck },
    { name: 'Regional Fines', path: '/fines', icon: Receipt },
    { name: 'Dispute Resolution', path: '/disputes', icon: Scale },
    { name: 'Issue Direct Citation', path: '/officer/issue-fine', icon: FilePlus2 },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const supervisorLinks = [
    { name: 'Operations Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Reports Queue', path: '/officer/queue', icon: ClipboardCheck },
    { name: 'Fines & Collections', path: '/fines', icon: Receipt },
    { name: 'Dispute Decisions', path: '/disputes', icon: Scale },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const financeLinks = [
    { name: 'Operations Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Fines & Collections', path: '/fines', icon: Receipt },
    { name: 'Refunds & Disputes', path: '/disputes', icon: Scale },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const adminLinks = [
    { name: 'Operations Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'All Reports Queue', path: '/officer/queue', icon: ClipboardCheck },
    { name: 'Fines & Collections', path: '/fines', icon: Receipt },
    { name: 'Disputes & Refunds', path: '/disputes', icon: Scale },
    { name: 'Regions & Fee Rules', path: '/admin/regions', icon: Map },
    { name: 'Officers & Users', path: '/admin/users', icon: Users },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const links =
    user?.role === 'admin'
      ? adminLinks
      : user?.role === 'supervisor'
        ? supervisorLinks
        : user?.role === 'finance'
          ? financeLinks
          : user?.role === 'officer'
            ? officerLinks
            : citizenLinks;

  return (
    <aside
      className={`fixed lg:sticky top-16 left-0 h-[calc(100vh-4rem)] w-64 bg-white border-r border-slate-200 transition-transform duration-200 z-30 lg:translate-x-0 no-print ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="p-4 flex flex-col h-full justify-between overflow-y-auto">
        <div className="space-y-5">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-3 block mb-2">
              {user?.role === 'admin'
                ? 'Administration'
                : user?.role === 'officer'
                  ? 'Enforcement Desk'
                  : 'Citizen Services'}
            </span>
            <nav className="space-y-1">
              <NavLink
                to="/"
                end
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-civic-50 text-civic-800 border border-civic-200/80'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <HomeIcon size={17} strokeWidth={1.9} />
                <span>Classic Home</span>
              </NavLink>
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-civic-50 text-civic-800 border border-civic-200/80 border-l-[3px] border-l-civic-800 font-semibold'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`
                    }
                  >
                    <Icon size={17} strokeWidth={1.9} />
                    <span>{link.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        {user && (
          <div className="border-t border-slate-200 pt-4 px-2 space-y-2">
            <div className="text-xs text-slate-500">
              <p className="font-semibold text-slate-700 truncate">{user.name}</p>
              <p className="truncate">{user.email}</p>
              {user.badgeNumber && (
                <p className="font-mono text-[11px] text-civic-700 mt-0.5">
                  Badge: {user.badgeNumber}
                </p>
              )}
              {user.vehiclePlates?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {user.vehiclePlates.map((plate) => (
                    <span key={plate} className="plate-chip text-[10px]">
                      {plate}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
