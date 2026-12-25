"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import api from '../../lib/api';
import AdminLayout from '../../components/AdminLayout';
import { PullToRefresh } from '@/components/MobilePrimitives';

interface Activity {
  id: string;
  type: string;
  description: string;
  timestamp: string;
}

const STATUS_ROWS = [
  { key: 'submitted',             label: 'Pending review', color: '#EDBF9B', href: '/admin/applications?status=submitted' },
  { key: 'under_review',          label: 'Under review',   color: '#C0BEB9', href: '/admin/applications?status=under_review' },
  { key: 'requested_more_docs',   label: 'More docs',      color: '#9C9A96', href: '/admin/applications?status=requested_more_docs' },
  { key: 'pending_letter_upload', label: 'Need letter',    color: '#D9A679', href: '/admin/applications?status=pending_letter_upload' },
  { key: 'approved',              label: 'Approved',       color: '#58B884', href: '/admin/applications?status=approved' },
  { key: 'rejected',              label: 'Rejected',       color: '#E05A47', href: '/admin/applications?status=rejected' },
] as const;

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    fetchStats();
    fetchActivities();
  }, []);

  const fetchStats = async () => {
    try {
      const r = await api.get('/admin/stats');
      setStats(r.data);
    } catch (e: any) {
      setError(e?.response?.data?.error || e.message || 'Failed to load stats');
    } finally {
      setLoading(false);
    }
  };

  const fetchActivities = async () => {
    try {
      const r = await api.get('/admin/activities?limit=6');
      setActivities(r.data.activities || []);
    } catch {}
  };

  const byStatus: Record<string, number> = stats?.byStatus || {};
  const total = stats
    ? Object.values(byStatus).reduce((a: number, b: unknown) => a + (typeof b === 'number' ? b : 0), 0)
    : 0;
  const pending = stats?.pending ?? 0;
  const needLetter = byStatus.pending_letter_upload ?? 0;
  const approved = byStatus.approved ?? 0;
  const rejected = byStatus.rejected ?? 0;
  const decided = approved + rejected;
  const remaining = Math.max(0, total - decided);
  const approvalRate = total > 0 ? Math.round((approved / total) * 100) : 0;

  // Von Restorff: ONE primary accent button on the entire Overview screen
  const primaryAction = (
    <Link
      href={pending > 0 ? '/admin/review' : '/admin/applications'}
      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground text-base font-medium transition-[background-color,transform] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FD7B41]/40"
    >
      {pending > 0 ? `Review pending (${pending.toLocaleString()})` : 'View all applications'}
    </Link>
  );

  return (
    <AdminLayout
      title="Overview"
      description="Applications, placements, and review progress"
      action={loading ? undefined : primaryAction}
    >
      {error && (
        <div
          className="rounded-lg px-4 py-3 text-base"
          style={{
            backgroundColor: 'rgba(224,90,71,0.1)',
            color: 'var(--adm-red)',
            border: '1px solid rgba(224,90,71,0.28)',
          }}
        >
          {error}
        </div>
      )}

      <PullToRefresh onRefresh={async () => { await Promise.all([fetchStats(), fetchActivities()]); }} className="space-y-6">
      {/* Stat row: peeking horizontal swipe row on phones, 4-col grid on desktop */}
      <div className="mobile-peek-row grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total applications"
          value={loading ? null : total}
          meta="All submitted records"
          href="/admin/applications"
        />
        <StatCard
          label="Pending review"
          value={loading ? null : pending}
          meta={total > 0 ? `${Math.round((pending / total) * 100)}% of total` : 'Waiting for review'}
          dotColor="#EDBF9B"
          href="/admin/applications?status=submitted"
        />
        <StatCard
          label="Approved"
          value={loading ? null : approved}
          meta={total > 0 ? `${approvalRate}% approval rate` : 'No decisions yet'}
          dotColor="#58B884"
          href="/admin/applications?status=approved"
        />
        <StatCard
          label="Rejected"
          value={loading ? null : rejected}
          meta={total > 0 ? `${Math.round((rejected / total) * 100)}% of total` : 'No rejections'}
          dotColor="#E05A47"
          href="/admin/applications?status=rejected"
        />
      </div>

      {/* Main focal moment: review progress pipeline (Zeigarnik) + focused queue (Hick's Law) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7">
          <StatusBreakdown byStatus={byStatus} total={total} decided={decided} remaining={remaining} loading={loading} />
        </div>
        <div className="lg:col-span-5">
          <ActionQueue pending={pending} needLetter={needLetter} loading={loading} />
        </div>
      </div>

      {/* Activity log */}
      <RecentActivity activities={activities} loading={loading} />
      </PullToRefresh>
    </AdminLayout>
  );
}

// ─── StatCard ────────────────────────────────────────────────────────────────
function StatCard({
  label,
  value,
  meta,
  dotColor,
  href,
}: {
  label: string;
  value: number | null;
  meta: string;
  dotColor?: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-xl p-5 flex flex-col justify-between gap-3 transition-[border-color,background-color,transform] active:scale-[0.98] hover:border-[#F0EFEE]/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FD7B41]"
      style={{
        backgroundColor: 'var(--adm-surface)',
        border: '1px solid var(--adm-border)',
        borderRadius: 'var(--adm-radius-card)',
      }}
    >
      <div className="flex items-center gap-2">
        {dotColor && (
          <span
            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: dotColor }}
            aria-hidden="true"
          />
        )}
        <p className="text-sm font-medium" style={{ color: 'var(--adm-text-muted)' }}>
          {label}
        </p>
      </div>
      <div>
        <p
          className="text-3xl font-medium tracking-tight tabular-nums leading-none"
          style={{ color: 'var(--adm-text)' }}
        >
          {value === null ? (
            <span
              className="inline-block w-14 h-7 rounded"
              style={{ backgroundColor: 'var(--adm-surface-2)' }}
            />
          ) : (
            value.toLocaleString()
          )}
        </p>
        <p className="text-xs mt-2 tabular-nums" style={{ color: 'var(--adm-text-dim)' }}>
          {meta}
        </p>
      </div>
    </Link>
  );
}

// ─── StatusBreakdown (Zeigarnik progress + clickable stages) ─────────────────
function StatusBreakdown({
  byStatus,
  total,
  decided,
  remaining,
  loading,
}: {
  byStatus: Record<string, number>;
  total: number;
  decided: number;
  remaining: number;
  loading: boolean;
}) {
  const rows = STATUS_ROWS.map((row) => ({
    ...row,
    count: byStatus[row.key] ?? 0,
  }));
  const decidedPct = total > 0 ? Math.round((decided / total) * 100) : 0;

  return (
    <section
      className="rounded-xl p-5 h-full flex flex-col"
      style={{
        backgroundColor: 'var(--adm-surface)',
        border: '1px solid var(--adm-border)',
        borderRadius: 'var(--adm-radius-card)',
      }}
    >
      <div className="flex items-baseline justify-between gap-4 mb-5">
        <div>
          <h2 className="text-base font-medium" style={{ color: 'var(--adm-text)' }}>
            Application pipeline
          </h2>
          <p className="text-sm mt-0.5 tabular-nums" style={{ color: 'var(--adm-text-dim)' }}>
            {loading
              ? 'Loading review progress'
              : total === 0
                ? 'No applications yet'
                : remaining === 0
                  ? `All ${total.toLocaleString()} applications decided`
                  : `${decided.toLocaleString()} of ${total.toLocaleString()} decided · ${remaining.toLocaleString()} left`}
          </p>
        </div>
        <span
          className="text-sm font-mono tabular-nums flex-shrink-0"
          style={{ color: remaining === 0 && total > 0 ? '#58B884' : 'var(--adm-text-muted)' }}
        >
          {loading ? '—' : `${decidedPct}%`}
        </span>
      </div>

      {/* Single stacked proportion bar */}
      <div
        className="w-full h-2.5 rounded-full overflow-hidden flex gap-0.5 mb-5"
        style={{ backgroundColor: 'var(--adm-bg)' }}
        aria-hidden="true"
      >
        {total > 0 &&
          rows.map((row) =>
            row.count > 0 ? (
              <div
                key={row.key}
                className="transition-[width] duration-700 ease-out"
                style={{
                  width: `${(row.count / total) * 100}%`,
                  backgroundColor: row.color,
                }}
              />
            ) : null
          )}
      </div>

      {/* Clickable stage rows (min 44px tap target) */}
      <div className="space-y-1 flex-1">
        {rows.map((row) => {
          const pct = total > 0 ? (row.count / total) * 100 : 0;
          return (
            <Link
              key={row.key}
              href={row.href}
              className="grid grid-cols-[136px_1fr_68px] sm:grid-cols-[156px_1fr_80px] items-center gap-3 min-h-[44px] px-2 -mx-2 rounded-lg transition-[background-color,transform] active:scale-[0.99] hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FD7B41]"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: row.color }}
                  aria-hidden="true"
                />
                <span className="text-sm truncate" style={{ color: 'var(--adm-text-muted)' }}>
                  {row.label}
                </span>
              </div>
              <div
                className="h-1.5 rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--adm-bg)' }}
              >
                <div
                  className="h-full rounded-full transition-[width] duration-700 ease-out"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: row.count > 0 ? row.color : 'transparent',
                  }}
                />
              </div>
              <div className="text-right font-mono text-xs tabular-nums" style={{ color: 'var(--adm-text)' }}>
                {loading ? '—' : row.count.toLocaleString()}
                <span className="ml-1.5" style={{ color: 'var(--adm-text-dim)' }}>
                  {loading ? '' : `${Math.round(pct)}%`}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

// ─── ActionQueue (Hick's Law + Peak-end celebration) ─────────────────────────
function ActionQueue({
  pending,
  needLetter,
  loading,
}: {
  pending: number;
  needLetter: number;
  loading: boolean;
}) {
  const tasks = [
    {
      href: '/admin/review',
      label: 'Review pending applications',
      count: pending,
      dot: '#EDBF9B',
    },
    {
      href: '/admin/applications?status=pending_letter_upload',
      label: 'Upload pending letters',
      count: needLetter,
      dot: '#D9A679',
    },
  ].filter((t) => t.count > 0);

  const allCaughtUp = !loading && tasks.length === 0;

  return (
    <section
      className="rounded-xl p-5 h-full flex flex-col"
      style={{
        backgroundColor: 'var(--adm-surface)',
        border: '1px solid var(--adm-border)',
        borderRadius: 'var(--adm-radius-card)',
      }}
    >
      <div className="mb-4">
        <h2 className="text-base font-medium" style={{ color: 'var(--adm-text)' }}>
          Needs attention
        </h2>
        <p className="text-sm mt-0.5" style={{ color: 'var(--adm-text-dim)' }}>
          {loading
            ? 'Checking review queue'
            : allCaughtUp
              ? 'Queue is clear'
              : 'Items waiting for your decision'}
        </p>
      </div>

      {loading ? (
        <div className="space-y-2 flex-1">
          <div className="h-11 rounded-lg" style={{ backgroundColor: 'var(--adm-bg)' }} />
          <div className="h-11 rounded-lg" style={{ backgroundColor: 'var(--adm-bg)' }} />
        </div>
      ) : allCaughtUp ? (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 rounded-lg"
          style={{ backgroundColor: 'var(--adm-bg)', border: '1px solid var(--adm-border)' }}
        >
          <motion.div
            initial={{ scale: 0.65, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="w-12 h-12 rounded-full flex items-center justify-center mb-3"
            style={{ backgroundColor: 'rgba(88,184,132,0.14)', border: '1px solid rgba(88,184,132,0.35)' }}
          >
            <svg className="w-6 h-6 text-[#58B884]" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            </svg>
          </motion.div>
          <p className="text-base font-medium" style={{ color: 'var(--adm-text)' }}>
            All caught up
          </p>
          <p className="text-sm mt-1" style={{ color: 'var(--adm-text-dim)' }}>
            No pending applications or missing letters
          </p>
        </motion.div>
      ) : (
        <div className="space-y-2 flex-1">
          {tasks.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="flex items-center gap-3 min-h-[48px] px-3.5 rounded-lg border transition-[background-color,border-color,transform] active:scale-[0.98] hover:border-[#F0EFEE]/20 hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FD7B41]"
              style={{
                backgroundColor: 'var(--adm-bg)',
                borderColor: 'var(--adm-border)',
              }}
            >
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: t.dot }}
                aria-hidden="true"
              />
              <span className="text-sm font-medium flex-1 truncate" style={{ color: 'var(--adm-text)' }}>
                {t.label}
              </span>
              <span
                className="font-mono text-xs tabular-nums px-2 py-0.5 rounded-md flex-shrink-0"
                style={{ backgroundColor: 'var(--adm-surface-2)', color: 'var(--adm-text)' }}
              >
                {t.count.toLocaleString()}
              </span>
              <i
                className="fi fi-rr-angle-right text-xs flex-shrink-0"
                style={{ color: 'var(--adm-text-dim)' }}
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      )}

      {/* Single quiet secondary link instead of repeating the whole sidebar */}
      <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--adm-border)' }}>
        <Link
          href="/admin/fields"
          className="inline-flex items-center justify-center w-full min-h-[44px] px-4 rounded-lg border text-sm font-medium transition-[background-color,transform] active:scale-[0.98] hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FD7B41]"
          style={{ borderColor: 'var(--adm-border)', color: 'var(--adm-text)' }}
        >
          Manage internship fields
        </Link>
      </div>
    </section>
  );
}

// ─── RecentActivity ──────────────────────────────────────────────────────────
const ACTIVITY_DOTS: Record<string, string> = {
  application_approved:  '#58B884',
  application_submitted: '#EDBF9B',
  application_rejected:  '#E05A47',
  field_created:         '#C0BEB9',
};

function formatTimeAgo(ts: string) {
  const diff = Date.now() - new Date(ts).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function RecentActivity({ activities, loading }: { activities: Activity[]; loading: boolean }) {
  return (
    <section
      className="rounded-xl p-5"
      style={{
        backgroundColor: 'var(--adm-surface)',
        border: '1px solid var(--adm-border)',
        borderRadius: 'var(--adm-radius-card)',
      }}
    >
      <div className="flex items-baseline justify-between gap-4 mb-3">
        <h2 className="text-base font-medium" style={{ color: 'var(--adm-text)' }}>
          Recent activity
        </h2>
        <span className="text-xs font-mono tabular-nums" style={{ color: 'var(--adm-text-dim)' }}>
          {loading ? '—' : `${activities.length} events`}
        </span>
      </div>

      {activities.length === 0 ? (
        <div className="py-8 text-center text-sm" style={{ color: 'var(--adm-text-dim)' }}>
          No recent activity
        </div>
      ) : (
        <div className="divide-y" style={{ borderColor: 'var(--adm-border)' }}>
          {activities.map((a) => {
            const dot = ACTIVITY_DOTS[a.type] ?? '#9C9A96';
            return (
              <div
                key={a.id}
                className="flex items-center gap-3 min-h-[44px] py-2"
                style={{ borderColor: 'var(--adm-border)' }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: dot }}
                  aria-hidden="true"
                />
                <p className="flex-1 text-sm min-w-0 truncate" style={{ color: 'var(--adm-text)' }}>
                  {a.description}
                </p>
                <span
                  className="text-xs font-mono tabular-nums flex-shrink-0"
                  style={{ color: 'var(--adm-text-dim)' }}
                >
                  {formatTimeAgo(a.timestamp)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
