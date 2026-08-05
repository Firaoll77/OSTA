"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

export default function TrackPage() {
  const apiBase = useMemo(() => process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000', []);
  const [apps, setApps] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const userStr = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
  const user = userStr ? safeParse(userStr) : null;

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    const load = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${apiBase}/applications`, { headers: { Authorization: `Bearer ${token}` } });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load applications');
        setApps(json.applications || []);
        setError(null);
      } catch (e: any) {
        setError(e.message || 'Failed to load applications');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [apiBase, token]);

  const filtered = apps.filter(a => !filter || (a._id?.toLowerCase().includes(filter.toLowerCase()) || a.status?.toLowerCase().includes(filter.toLowerCase())));

  if (!token) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
        <div className="mx-auto max-w-4xl px-4 py-16 space-y-8">
          {/* Header Section */}
          <div className="text-center space-y-4">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-4xl shadow-2xl mx-auto">
              🔍
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Track Your Application
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Login to view your application status and download your approval letter when available.
            </p>
          </div>

          {/* Login Card */}
          <div className="rounded-3xl border border-white/20 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl p-8 shadow-2xl max-w-md mx-auto">
            <div className="text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-2xl shadow-lg mx-auto">
                🔐
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
                  Access Required
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  Please login to access your application tracking dashboard
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <Link 
                  href="/login" 
                  className="rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105"
                >
                  🔑 Login to Track
                </Link>
                <Link 
                  href="/register" 
                  className="rounded-2xl border-2 border-gray-200 dark:border-gray-600 px-6 py-3 font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-300"
                >
                  📝 Create Account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20">
      <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
        {/* Header Section */}
        <div className="rounded-3xl border border-white/20 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 backdrop-blur-xl p-8 shadow-2xl">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-3xl shadow-xl">🔍</div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Track Application
                </h1>
                <p className="text-gray-600 dark:text-gray-300 mt-1">Monitor your internship application progress</p>
              </div>
            </div>
            {user?.name && (
              <div className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-6 py-3 font-semibold shadow-xl">
                👋 Welcome, {user.name}
              </div>
            )}
          </div>
        </div>

        {/* Applications Table */}
        <div className="rounded-3xl border border-white/20 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl p-8 shadow-2xl">
          <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-2xl shadow-lg">📊</div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-gray-200 dark:to-gray-400 bg-clip-text text-transparent">
                Your Applications
              </h2>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                value={filter}
                onChange={(e)=>setFilter(e.target.value)}
                placeholder="Filter by ID or status"
                className="rounded-2xl border-2 border-gray-200 dark:border-gray-600 pl-10 pr-4 py-3 text-sm bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
              />
            </div>
          </div>

          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                <span className="text-lg font-medium text-gray-600 dark:text-gray-300">Loading applications...</span>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-2xl bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 border border-red-200 dark:border-red-700 p-6 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-400 to-pink-500 flex items-center justify-center text-lg shadow-md">⚠️</div>
              <span className="text-red-800 dark:text-red-200 font-medium">{error}</span>
            </div>
          )}

          {!loading && !error && (
            <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-600">
              <table className="min-w-full bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800">
                  <tr>
                    <Th>📋 ID</Th>
                    <Th>📊 Status</Th>
                    <Th>📅 Submitted</Th>
                    <Th>👀 Reviewed</Th>
                    <Th>⚡ Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((a) => (
                    <tr key={a._id} className="hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-colors duration-200 border-b border-gray-100 dark:border-gray-700">
                      <Td>
                        <span className="font-mono text-sm bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-lg">
                          {a._id?.slice(-8) || 'N/A'}
                        </span>
                      </Td>
                      <Td>
                        <StatusBadge status={a.status} />
                      </Td>
                      <Td>
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          {a.submittedAt ? new Date(a.submittedAt).toLocaleDateString() : '—'}
                        </span>
                      </Td>
                      <Td>
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          {a.reviewedAt ? new Date(a.reviewedAt).toLocaleDateString() : '—'}
                        </span>
                      </Td>
                      <Td>
                        <div className="flex items-center gap-2">
                          <Link 
                            href={`/applications/${a._id}`} 
                            className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-3 py-2 text-sm font-medium hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
                          >
                            👁️ Open
                          </Link>
                          {a.status === 'approved' && (
                            <Link 
                              href="/dashboard" 
                              className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-3 py-2 text-sm font-medium hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
                            >
                              📥 Download
                            </Link>
                          )}
                        </div>
                      </Td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-4">
                          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-400 to-gray-500 flex items-center justify-center text-2xl shadow-lg">📭</div>
                          <div>
                            <p className="text-lg font-medium text-gray-600 dark:text-gray-300">No applications found</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Try adjusting your search filter</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Apply Now Section */}
        <div className="rounded-3xl border border-white/20 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 backdrop-blur-xl p-8 shadow-2xl">
          <div className="flex items-center gap-6 flex-wrap">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-3xl shadow-xl">🚀</div>
            <div className="flex-1 min-w-0">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
                Ready to Apply?
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Start a new internship application with your personal information and required documents.
              </p>
            </div>
            <Link 
              href="/apply" 
              className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-8 py-4 text-lg font-semibold hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105"
            >
              📝 Apply Now
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

function safeParse(s: string) {
  try { return JSON.parse(s); } catch { return null; }
}

function StatusBadge({ status }: { status: string }) {
  const getStatusConfig = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'submitted':
      case 'under_review':
        return {
          bg: 'from-yellow-100 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30',
          border: 'border-yellow-200 dark:border-yellow-700',
          text: 'text-yellow-800 dark:text-yellow-200',
          icon: '🟡'
        };
      case 'approved':
        return {
          bg: 'from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30',
          border: 'border-green-200 dark:border-green-700',
          text: 'text-green-800 dark:text-green-200',
          icon: '✅'
        };
      case 'rejected':
        return {
          bg: 'from-red-100 to-pink-100 dark:from-red-900/30 dark:to-pink-900/30',
          border: 'border-red-200 dark:border-red-700',
          text: 'text-red-800 dark:text-red-200',
          icon: '❌'
        };
      case 'pending_letter_upload':
        return {
          bg: 'from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30',
          border: 'border-blue-200 dark:border-blue-700',
          text: 'text-blue-800 dark:text-blue-200',
          icon: '📋'
        };
      default:
        return {
          bg: 'from-gray-100 to-slate-100 dark:from-gray-900/30 dark:to-slate-900/30',
          border: 'border-gray-200 dark:border-gray-700',
          text: 'text-gray-800 dark:text-gray-200',
          icon: '⏳'
        };
    }
  };

  const config = getStatusConfig(status);
  
  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r ${config.bg} border ${config.border} ${config.text}`}>
      <span>{config.icon}</span>
      <span className="capitalize">{status?.replace('_', ' ') || 'Unknown'}</span>
    </span>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="text-left px-6 py-4 font-semibold text-gray-700 dark:text-gray-200">{children}</th>;
}
function Td({ children, colSpan }: { children: React.ReactNode; colSpan?: number }) {
  return <td className="px-6 py-4" colSpan={colSpan}>{children}</td>;
}
