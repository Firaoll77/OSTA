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

  const filtered = apps.filter(a =>
    !filter || (
      a._id?.toLowerCase().includes(filter.toLowerCase()) ||
      a.status?.toLowerCase().includes(filter.toLowerCase())
    )
  );

  if (!token) {
    return (
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-md px-4 py-20 text-center">
          <div className="mb-6">
            <svg className="w-12 h-12 text-muted-foreground mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Track Your Application</h1>
          <p className="text-muted-foreground mb-8">
            Log in to view your application status and download your approval letter.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              href="/login"
              className="rounded-lg bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary-hover transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="rounded-lg border border-border px-6 py-3 font-medium text-foreground hover:bg-muted transition-colors"
            >
              Create account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
        {/* Page header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Track Application</h1>
            {user?.name && (
              <p className="text-sm text-muted-foreground mt-0.5">Logged in as {user.name}</p>
            )}
          </div>
          <Link
            href="/apply"
            className="rounded-lg bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:bg-primary-hover transition-colors"
          >
            New application
          </Link>
        </div>

        {/* Table card */}
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border flex-wrap">
            <h2 className="text-base font-semibold text-foreground">Your applications</h2>
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Filter by ID or status"
                className="rounded-lg border border-border bg-background pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              />
            </div>
          </div>

          {loading && (
            <div className="flex items-center justify-center py-16 gap-3 text-muted-foreground">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-border border-t-foreground"></div>
              <span className="text-sm">Loading…</span>
            </div>
          )}

          {error && (
            <div className="mx-6 my-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
              {error}
            </div>
          )}

          {!loading && !error && (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <Th>ID</Th>
                    <Th>Status</Th>
                    <Th>Submitted</Th>
                    <Th>Reviewed</Th>
                    <Th>Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((a) => (
                    <tr key={a._id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <Td>
                        <span className="font-mono text-xs bg-muted px-2 py-1 rounded">
                          {a._id?.slice(-8) || 'N/A'}
                        </span>
                      </Td>
                      <Td>
                        <StatusBadge status={a.status} />
                      </Td>
                      <Td>
                        <span className="text-muted-foreground">
                          {a.submittedAt ? new Date(a.submittedAt).toLocaleDateString() : '—'}
                        </span>
                      </Td>
                      <Td>
                        <span className="text-muted-foreground">
                          {a.reviewedAt ? new Date(a.reviewedAt).toLocaleDateString() : '—'}
                        </span>
                      </Td>
                      <Td>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/applications/${a._id}`}
                            className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium hover:bg-muted transition-colors"
                          >
                            Open
                          </Link>
                          {a.status === 'approved' && (
                            <Link
                              href="/dashboard"
                              className="rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-xs font-medium hover:bg-primary-hover transition-colors"
                            >
                              Download
                            </Link>
                          )}
                        </div>
                      </Td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-16 text-center">
                        <svg className="w-8 h-8 text-muted-foreground mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                        <p className="text-sm font-medium text-foreground">No applications found</p>
                        <p className="text-xs text-muted-foreground mt-1">Try adjusting your filter, or start a new application.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Apply CTA */}
        <div className="rounded-xl border border-border bg-card px-6 py-5 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="text-sm font-semibold text-foreground">Ready to apply?</p>
            <p className="text-sm text-muted-foreground">Start a new internship application with your documents.</p>
          </div>
          <Link
            href="/apply"
            className="rounded-lg bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:bg-primary-hover transition-colors"
          >
            Apply now
          </Link>
        </div>
      </div>
    </main>
  );
}

function safeParse(s: string) {
  try { return JSON.parse(s); } catch { return null; }
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { dot: string; label: string }> = {
    submitted:              { dot: 'bg-yellow-500', label: 'Submitted' },
    under_review:           { dot: 'bg-yellow-500', label: 'Under review' },
    approved:               { dot: 'bg-green-500',  label: 'Approved' },
    rejected:               { dot: 'bg-red-500',    label: 'Rejected' },
    pending_letter_upload:  { dot: 'bg-blue-500',   label: 'Pending letter' },
    requested_more_docs:    { dot: 'bg-orange-500', label: 'More docs needed' },
  };
  const cfg = map[status?.toLowerCase()] ?? { dot: 'bg-muted-foreground', label: status?.replace(/_/g, ' ') || 'Unknown' };

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground capitalize">
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot}`} aria-hidden="true" />
      {cfg.label}
    </span>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{children}</th>;
}

function Td({ children, colSpan }: { children: React.ReactNode; colSpan?: number }) {
  return <td className="px-6 py-4" colSpan={colSpan}>{children}</td>;
}
