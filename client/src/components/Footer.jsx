import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, LockKeyhole, PhoneCall, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-civic-900 text-slate-300 border-t border-slate-800 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-slate-800">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-white">
              <div className="h-9 w-9 rounded-lg bg-civic-700 border border-civic-600 flex items-center justify-center">
                <ShieldCheck size={19} />
              </div>
              <div>
                <span className="font-display font-bold text-base block leading-tight">
                  TrafficGuard
                </span>
                <span className="text-[11px] text-slate-400 block">
                  Municipal Compliance Bureau
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Centralized traffic violation intake, regional officer verification, statutory fine
              management, and transparent dispute resolution.
            </p>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white mb-3">
              Citizen Services
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/lookup" className="hover:text-white transition-colors">
                  Public Citation Lookup
                </Link>
              </li>
              <li>
                <Link to="/report-violation" className="hover:text-white transition-colors">
                  Report Traffic Violation
                </Link>
              </li>
              <li>
                <Link to="/fines" className="hover:text-white transition-colors">
                  Online Fine Payment
                </Link>
              </li>
              <li>
                <Link to="/disputes" className="hover:text-white transition-colors">
                  File Dispute & Refund Claim
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white mb-3">
              Access Portals
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Citizen & Officer Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Citizen Account Registration
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 transition-colors"
                >
                  <LockKeyhole size={12} />
                  Administrator Security Gate
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white mb-3">
              Compliance Support
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <Mail size={13} className="text-slate-400 shrink-0" />
                <span>dispatch@trafficguard.gov</span>
              </li>
              <li className="flex items-center gap-2">
                <PhoneCall size={13} className="text-slate-400 shrink-0" />
                <span>Helpline: 1-800-555-0199</span>
              </li>
              <li className="text-[11px] text-slate-500 pt-1">
                Mon–Sat, 08:00–20:00 Local Dispatch Hours
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
          <span>© {new Date().getFullYear()} TrafficGuard Municipal Traffic Authority.</span>
          <span className="font-mono">JWT RBAC • Audit-Logged Enforcement Registry</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
