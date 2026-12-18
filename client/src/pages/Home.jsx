import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  ClipboardCheck,
  CreditCard,
  Search,
  MapPin,
  ShieldCheck,
  ArrowRight,
  Scale,
  Users,
  CheckCircle2,
  Calendar,
  FileCheck2,
  LockKeyhole,
  ChevronRight,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import Card from '../components/Card';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency, formatDate } from '../utils/formatters';

const Home = () => {
  const { user } = useAuth();
  const [regions, setRegions] = useState([]);
  const [rules, setRules] = useState([]);
  const [metaLoading, setMetaLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');

  // Quick inline lookup state
  const [query, setQuery] = useState('');
  const [lookupResults, setLookupResults] = useState([]);
  const [lookupSearched, setLookupSearched] = useState(false);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');

  useEffect(() => {
    const loadPublicCatalog = async () => {
      try {
        const [regRes, ruleRes] = await Promise.all([
          api.get('/regions'),
          api.get('/violation-rules'),
        ]);
        setRegions(regRes.data.data || []);
        setRules(ruleRes.data.data || []);
      } catch (err) {
        console.error('Failed to load public directory', err);
      } finally {
        setMetaLoading(false);
      }
    };
    loadPublicCatalog();
  }, []);

  const runQuickLookup = async (e, overrideQuery) => {
    if (e) e.preventDefault();
    const target = (overrideQuery ?? query).trim();
    if (!target) return;
    if (overrideQuery) setQuery(overrideQuery);

    setLookupLoading(true);
    setLookupError('');
    try {
      const res = await api.get('/fines/lookup', { params: { query: target } });
      setLookupResults(res.data.data || []);
      setLookupSearched(true);
    } catch (err) {
      setLookupError(err.response?.data?.message || 'Unable to check citation status.');
      setLookupResults([]);
    } finally {
      setLookupLoading(false);
    }
  };

  const categories = ['All', ...Array.from(new Set(rules.map((r) => r.category)))];
  const filteredRules =
    activeCategory === 'All' ? rules : rules.filter((r) => r.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-slate-900 flex flex-col">
      <Navbar showPublicNav />

      <main className="flex-1">
        {/* Editorial Civic Hero + Live Citation Lookup Card */}
        <section className="bg-white bg-civic-grid border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-civic-50 border border-civic-200 text-civic-800 text-xs font-semibold">
                <ShieldCheck size={14} />
                <span>Department of Traffic Compliance & Enforcement</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-slate-900 tracking-[-0.02em] leading-[1.12]">
                Report road violations with evidence. Check & settle citations online.
              </h1>

              <p className="text-base sm:text-[17px] text-slate-600 leading-relaxed max-w-2xl">
                TrafficGuard brings citizen violation reporting, regional officer verification,
                standardized penalty schedules, online payments, and formal dispute refunds into
                one transparent civic registry.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {user ? (
                  <>
                    <Link to="/dashboard">
                      <Button size="lg">
                        Open My Dashboard
                        <ArrowRight size={16} />
                      </Button>
                    </Link>
                    <Link to="/report-violation">
                      <Button variant="outline" size="lg">
                        <Camera size={16} />
                        Submit Violation Report
                      </Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/register">
                      <Button size="lg">
                        <Camera size={16} />
                        Report a Violation
                      </Button>
                    </Link>
                    <Link to="/login">
                      <Button variant="outline" size="lg">
                        Sign In to Portal
                        <ArrowRight size={16} />
                      </Button>
                    </Link>
                  </>
                )}
                <a
                  href="#fee-schedule"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-civic-800 hover:underline px-2 py-1.5"
                >
                  Statutory Fee Schedule
                  <ChevronRight size={15} />
                </a>
              </div>

              {/* Compact Trust & Registry Metrics */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200 max-w-xl">
                <div>
                  <span className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums block">
                    {regions.length || 5}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    Regional Jurisdictions
                  </span>
                </div>
                <div>
                  <span className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums block">
                    {rules.length || 7}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    Standardized Rules
                  </span>
                </div>
                <div>
                  <span className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums block">
                    100%
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    Audit-Tracked Decisions
                  </span>
                </div>
              </div>
            </div>

            {/* Official Citation Lookup Card */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-slate-200 rounded-xl shadow-panel overflow-hidden">
                <div className="bg-civic-900 text-white px-5 py-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Search size={15} className="text-amber-400" />
                    <span className="font-display text-sm font-bold tracking-tight">
                      Citation & Plate Status Check
                    </span>
                  </div>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-civic-800 border border-civic-700 text-slate-200">
                    PUBLIC REGISTRY
                  </span>
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Enter your vehicle registration plate or official fine number to verify balance
                    due, late fees, due date, or payment confirmation.
                  </p>

                  <form onSubmit={(e) => runQuickLookup(e)} className="space-y-2.5">
                    <div className="relative">
                      <Search
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="e.g. MH12AB4821 or TG-FN-2026-4001"
                        className="w-full bg-slate-50 focus:bg-white border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm font-mono uppercase text-slate-900 placeholder:normal-case placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-civic-700 transition-colors"
                      />
                    </div>
                    <Button type="submit" className="w-full py-2.5" disabled={lookupLoading}>
                      {lookupLoading ? 'Checking Registry...' : 'Check Citation Status'}
                    </Button>
                  </form>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                    <span>Sample plates:</span>
                    {['MH12AB4821', 'KA05MN9012', 'MH14XY7710'].map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => runQuickLookup(null, sample)}
                        className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 hover:bg-civic-50 border border-slate-200 hover:border-civic-600 text-slate-800 transition-colors"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>

                  {lookupError && (
                    <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3 py-2 rounded-lg">
                      {lookupError}
                    </div>
                  )}

                  {lookupSearched && (
                    <div className="border-t border-slate-200 pt-3.5 space-y-2.5">
                      {lookupResults.length === 0 ? (
                        <p className="text-xs text-slate-600 py-1">
                          No active citations matched{' '}
                          <span className="font-mono font-semibold">{query.toUpperCase()}</span>.
                        </p>
                      ) : (
                        lookupResults.map((fine) => (
                          <div
                            key={fine._id}
                            className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-slate-900">
                                  {fine.fineNumber}
                                </span>
                                <span className="plate-chip text-[11px]">{fine.vehiclePlate}</span>
                              </div>
                              <StatusBadge status={fine.status} />
                            </div>
                            <p className="text-xs font-semibold text-slate-800">
                              {fine.violationTitle}
                            </p>
                            <div className="flex items-center justify-between text-xs text-slate-500">
                              <span className="inline-flex items-center gap-1">
                                <Calendar size={12} />
                                Due {formatDate(fine.dueDate)}
                              </span>
                              <span className="font-mono font-bold text-sm text-slate-900 tabular-nums">
                                {formatCurrency(fine.totalDue ?? fine.amount)}
                              </span>
                            </div>
                            <div className="pt-1 flex justify-end">
                              <Link
                                to={user ? '/fines' : '/login'}
                                className="text-xs font-semibold text-civic-800 hover:underline inline-flex items-center gap-1"
                              >
                                {user ? 'Manage in My Fines' : 'Sign in to Pay or Dispute'}
                                <ArrowRight size={12} />
                              </Link>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Deep Civic Navy Showcase Band: Evidence-to-Resolution Architecture */}
        <section className="bg-civic-900 bg-navy-grid text-white border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-amber-400">
                  End-to-End Enforcement Lifecycle
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1.5">
                  Every report is verified against evidence before a fine is ever issued.
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <Camera size={18} className="text-sky-300" />
                    <span className="font-mono text-[11px] text-slate-400">01</span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-white">
                    Citizen Intake
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Photo or video evidence, plate number, and exact district routed automatically.
                  </p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <ClipboardCheck size={18} className="text-amber-300" />
                    <span className="font-mono text-[11px] text-slate-400">02</span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-white">
                    Officer Audit
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    District officers inspect media frames, verify plates, and issue citations.
                  </p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <FileCheck2 size={18} className="text-emerald-300" />
                    <span className="font-mono text-[11px] text-slate-400">03</span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-white">
                    Pay or Appeal
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Instant payment receipts or formal dispute filing with tracked refunds.
                  </p>
                </div>
              </div>
            </div>

            {/* Realistic Verification Dossier Preview */}
            <div className="lg:col-span-5">
              <div className="bg-slate-950/90 border border-slate-700/80 rounded-xl p-4 shadow-panel space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 border-b border-slate-800 pb-2">
                  <span>SAMPLE VERIFICATION RECORD</span>
                  <span className="text-emerald-400">VERIFIED • RPT-2026-1001</span>
                </div>
                <div className="rounded-lg overflow-hidden border border-slate-800 bg-slate-900">
                  <img
                    src="/uploads/sample-redlight-mh12ab4821.svg"
                    alt="Sample verified dashcam detection frame"
                    className="w-full h-44 object-cover"
                  />
                </div>
                <div className="flex items-center justify-between text-xs pt-1">
                  <div className="flex items-center gap-2">
                    <span className="plate-chip">MH12AB4821</span>
                    <span className="text-slate-300">V-101 Red Light</span>
                  </div>
                  <span className="font-mono font-bold text-amber-300">$150.00</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Districts + Interactive Fee Schedule */}
        <section id="fee-schedule" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5" id="regions">
              <Card
                title="Enforcement Regions"
                subtitle="Active municipal districts receiving violation reports"
              >
                {metaLoading ? (
                  <p className="text-xs text-slate-500 py-4">Loading regional districts...</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {regions.map((region) => (
                      <div key={region._id} className="py-3.5 first:pt-0 last:pb-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <MapPin size={14} className="text-civic-700 shrink-0" />
                            <span className="text-sm font-semibold text-slate-900">
                              {region.name}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-civic-50 border border-civic-200 text-civic-800">
                            {region.code}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 pl-5">
                          {region.zones?.join(' • ') || region.city}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            <div className="lg:col-span-7">
              <Card
                title="Official Statutory Fee Schedule"
                subtitle="Standard municipal penalty rates applied upon officer verification"
                noPadding
              >
                {/* Interactive Category Filter */}
                {!metaLoading && categories.length > 1 && (
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex flex-wrap gap-1.5">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setActiveCategory(cat)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                          activeCategory === cat
                            ? 'bg-civic-800 text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}

                {/* Mobile stacked view */}
                <div className="md:hidden divide-y divide-slate-100">
                  {metaLoading ? (
                    <p className="px-4 py-6 text-center text-xs text-slate-500">
                      Loading statutory schedule...
                    </p>
                  ) : (
                    filteredRules.map((rule) => (
                      <div key={rule._id} className="p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-civic-800">
                            {rule.code}
                          </span>
                          <StatusBadge status={rule.severity} />
                        </div>
                        <p className="text-sm font-medium text-slate-900">{rule.title}</p>
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>
                            {rule.category} • {rule.demeritPoints} pts
                          </span>
                          <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                            {formatCurrency(rule.baseFine)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Desktop table view */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                          Code
                        </th>
                        <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                          Violation Offense
                        </th>
                        <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                          Severity
                        </th>
                        <th className="px-4 py-3 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                          Points
                        </th>
                        <th className="px-4 py-3 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                          Base Fine
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {metaLoading ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-6 text-center text-xs text-slate-500">
                            Loading statutory schedule...
                          </td>
                        </tr>
                      ) : (
                        filteredRules.map((rule) => (
                          <tr key={rule._id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3 font-mono text-xs font-semibold text-civic-800 whitespace-nowrap">
                              {rule.code}
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-sm font-medium text-slate-900">{rule.title}</p>
                              <p className="text-xs text-slate-500">{rule.category}</p>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <StatusBadge status={rule.severity} />
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs text-slate-700 tabular-nums">
                              {rule.demeritPoints}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-sm font-bold text-slate-900 tabular-nums">
                              {formatCurrency(rule.baseFine)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Role-Based Portal Directory */}
        <section className="bg-white border-t border-slate-200 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <span className="text-xs font-semibold text-civic-700 uppercase tracking-wider">
                  Role-Isolated Portals
                </span>
                <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
                  Dedicated entry points for every role
                </h2>
              </div>
              <Link to={user ? '/dashboard' : '/login'}>
                <Button variant="outline" size="sm">
                  {user ? 'Open Active Workspace' : 'Sign In'}
                  <ArrowRight size={14} />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="border border-slate-200 rounded-xl p-5 bg-[#F8FAFC] flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-civic-800 font-display font-bold text-sm">
                    <Users size={17} />
                    <span>Citizens & Vehicle Owners</span>
                  </div>
                  <ul className="text-xs text-slate-600 space-y-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-700 shrink-0" />
                      Submit photo & video violation reports
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-700 shrink-0" />
                      Auto-link citations by vehicle plate
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-700 shrink-0" />
                      Pay fines online & file disputes for refunds
                    </li>
                  </ul>
                </div>
                <Link
                  to={user ? '/dashboard' : '/login'}
                  className="text-xs font-semibold text-civic-800 hover:underline inline-flex items-center gap-1"
                >
                  Citizen Portal <ArrowRight size={12} />
                </Link>
              </div>

              <div className="border border-slate-200 rounded-xl p-5 bg-[#F8FAFC] flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-civic-800 font-display font-bold text-sm">
                    <ClipboardCheck size={17} />
                    <span>Regional Traffic Officers</span>
                  </div>
                  <ul className="text-xs text-slate-600 space-y-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-700 shrink-0" />
                      Region-scoped evidence verification queue
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-700 shrink-0" />
                      Verify reports to generate official fines
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-700 shrink-0" />
                      Issue roadside citations & resolve disputes
                    </li>
                  </ul>
                </div>
                <Link
                  to={user ? '/dashboard' : '/login'}
                  className="text-xs font-semibold text-civic-800 hover:underline inline-flex items-center gap-1"
                >
                  Officer / Staff Sign In <ArrowRight size={12} />
                </Link>
              </div>

              <div className="border border-slate-200 rounded-xl p-5 bg-[#F8FAFC] flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-civic-800 font-display font-bold text-sm">
                    <Scale size={17} />
                    <span>Municipal Administrators</span>
                  </div>
                  <ul className="text-xs text-slate-600 space-y-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-700 shrink-0" />
                      System-wide collection & queue analytics
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-700 shrink-0" />
                      Configure enforcement regions & fee rules
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-700 shrink-0" />
                      Protected by dedicated Security Access Key
                    </li>
                  </ul>
                </div>
                <Link
                  to="/admin/login"
                  className="text-xs font-semibold text-civic-800 hover:underline inline-flex items-center gap-1"
                >
                  <LockKeyhole size={12} />
                  Admin Security Gate <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;
