import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, Receipt, Calendar, MapPin } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency, formatDate } from '../utils/formatters';

const LookupContent = () => {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/fines/lookup', { params: { query: query.trim() } });
      setResults(res.data.data || []);
      setSearched(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to search citations');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl shadow-card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <span className="text-xs font-semibold text-civic-700 uppercase tracking-wider">
              Public Enforcement Lookup
            </span>
            <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
              Check Fine Status & Payment Details
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Look up active citations by vehicle license plate or official fine number.
            </p>
          </div>
          {!user && (
            <Link to="/login" className="shrink-0">
              <Button variant="outline" size="sm">
                Citizen Sign In <ArrowRight size={14} />
              </Button>
            </Link>
          )}
        </div>

        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter plate (e.g. MH12AB4821) or citation # (TG-FN-2026-4001)"
              className="w-full bg-white border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm font-mono uppercase text-slate-900 placeholder:normal-case placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-civic-700"
            />
          </div>
          <Button type="submit" disabled={loading} className="px-6">
            {loading ? 'Searching...' : 'Check Status'}
          </Button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Quick test lookups:</span>
          {['MH12AB4821', 'KA05MN9012', 'TG-FN-2026-4001'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setQuery(sample)}
              className="font-mono px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-800 text-xs px-4 py-2.5 rounded-lg">
            {error}
          </div>
        )}
      </div>

      {searched && (
        <div className="space-y-4">
          <h2 className="font-display text-sm font-semibold text-slate-700 uppercase tracking-wider">
            {results.length} Citation{results.length === 1 ? '' : 's'} Found
          </h2>

          {results.length === 0 ? (
            <Card>
              <div className="text-center py-6">
                <Receipt size={28} className="mx-auto text-slate-400 mb-2" />
                <p className="text-sm font-medium text-slate-800">
                  No citations matched "{query.toUpperCase()}"
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Double-check the license plate characters or citation reference number.
                </p>
              </div>
            </Card>
          ) : (
            results.map((fine) => (
              <Card key={fine._id}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-slate-900">
                        {fine.fineNumber}
                      </span>
                      <span className="plate-chip">{fine.vehiclePlate}</span>
                      <StatusBadge status={fine.status} />
                    </div>
                    <p className="text-sm font-semibold text-slate-800">{fine.violationTitle}</p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      {fine.region && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} />
                          {fine.region.name} ({fine.region.code})
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={13} />
                        Due {formatDate(fine.dueDate)}
                      </span>
                    </div>
                  </div>

                  <div className="sm:text-right flex sm:flex-col items-center sm:items-end justify-between gap-2 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
                        Amount Due
                      </span>
                      <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                        {formatCurrency(fine.totalDue ?? fine.amount)}
                      </span>
                      {fine.lateFee > 0 && (
                        <span className="text-[11px] text-red-700 block">
                          incl. {formatCurrency(fine.lateFee)} late fee
                        </span>
                      )}
                    </div>
                    {fine.status === 'unpaid' && (
                      <Link to={user ? '/fines' : '/login'}>
                        <Button size="sm">
                          {user ? 'Go to My Fines to Pay' : 'Sign in to Pay / Dispute'}
                        </Button>
                      </Link>
                    )}
                    {fine.payment?.transactionId && (
                      <span className="text-[11px] font-mono text-emerald-700">
                        Paid Ref: {fine.payment.transactionId}
                      </span>
                    )}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
};

const PublicLookup = () => {
  const { user } = useAuth();

  if (user) {
    return (
      <DashboardLayout>
        <LookupContent />
      </DashboardLayout>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F8] flex flex-col">
      <Navbar showPublicNav />
      <main className="flex-1 px-4 sm:px-6 py-8">
        <LookupContent />
      </main>
      <Footer />
    </div>
  );
};

export default PublicLookup;
