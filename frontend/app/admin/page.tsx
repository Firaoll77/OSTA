"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../lib/api';
import AdminLayout from '../../components/AdminLayout';

interface Activity {
  id: string;
  type: string;
  description: string;
  timestamp: string;
}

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
      const r = await api.get('/admin/activities?limit=5');
      setActivities(r.data.activities || []);
    } catch {}
  };

  const total = stats
    ? Object.values(stats.byStatus || {}).reduce((a: number, b: unknown) => a + (typeof b === 'number' ? b : 0), 0)
    : 0;

  return (
    <AdminLayout title="Overview" description="Monitor applications, fields, and system activity.">

      {error && (
        <div className="rounded-xl px-4 py-3 text-sm"
             style={{ backgroundColor: 'rgba(255,86,48,.12)', color: '#ff5630', border: '1px solid rgba(255,86,48,.3)' }}>
          {error}
        </div>
      )}

      {/* ── Stat cards ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Applications"
          value={loading ? null : total}
          icon="fi-rr-document"
          accent="#FD7B41"
          shadow="rgba(253,123,65,.22) 0px 8px 16px 0px"
        />
        <StatCard
          title="Pending Review"
          value={loading ? null : (stats?.pending ?? 0)}
          icon="fi-rr-clock"
          accent="#EDBF9B"
          shadow="rgba(237,191,155,.22) 0px 8px 16px 0px"
        />
        <StatCard
          title="Approved"
          value={loading ? null : (stats?.byStatus?.approved ?? 0)}
          icon="fi-rr-check-circle"
          accent="#58B884"
          shadow="rgba(88,184,132,.22) 0px 8px 16px 0px"
        />
        <StatCard
          title="Rejected"
          value={loading ? null : (stats?.byStatus?.rejected ?? 0)}
          icon="fi-rr-ban"
          accent="#ff5630"
          shadow="rgba(255,86,48,.24) 0px 8px 16px 0px"
        />
      </div>

      {/* ── Lower two-col ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <QuickActions />
        <RecentActivity activities={activities} />
      </div>

    </AdminLayout>
  );
}

// ─── StatCard ────────────────────────────────────────────────────────────────
function StatCard({
  title,
  value,
  icon,
  accent,
  shadow,
}: {
  title: string;
  value: number | null;
  icon: string;
  accent: string;
  shadow: string;
}) {
  return (
    <div
      className="rounded-2xl p-5 flex items-center justify-between gap-4"
      style={{
        backgroundColor: 'var(--adm-surface)',
        boxShadow: 'var(--adm-shadow-card)',
        borderRadius: 'var(--adm-radius-card)',
      }}
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest mb-2"
           style={{ color: 'var(--adm-text-muted)', letterSpacing: '0.08em' }}>
          {title}
        </p>
        <p className="text-3xl font-semibold" style={{ color: 'var(--adm-text)', fontWeight: 600 }}>
          {value === null ? (
            <span className="inline-block w-12 h-8 rounded-lg animate-pulse" style={{ backgroundColor: 'var(--adm-surface-2)' }} />
          ) : value}
        </p>
      </div>
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${accent}1a`, boxShadow: shadow }}
      >
        <i className={`fi ${icon} text-xl`} style={{ color: accent }} />
      </div>
    </div>
  );
}

// ─── QuickActions ─────────────────────────────────────────────────────────────
const ACTIONS = [
  { href: '/admin/review',                              label: 'Review Pending Applications',  icon: 'fi-rr-clock' },
  { href: '/admin/fields',                              label: 'Manage Internship Fields',     icon: 'fi-rr-briefcase' },
  { href: '/admin/applications?status=pending_letter_upload', label: 'Upload Pending Letters', icon: 'fi-rr-upload' },
  { href: '/admin/applications',                        label: 'View All Applications',        icon: 'fi-rr-document' },
  { href: '/admin/announcements',                       label: 'Post Announcement',            icon: 'fi-rr-megaphone' },
  { href: '/admin/students',                            label: 'Manage Students',              icon: 'fi-rr-users' },
];

function QuickActions() {
  return (
    <div
      className="rounded-2xl p-5"
      style={{
        backgroundColor: 'var(--adm-surface)',
        boxShadow: 'var(--adm-shadow-card)',
        borderRadius: 'var(--adm-radius-card)',
      }}
    >
      <h2 className="text-base font-semibold mb-4" style={{ color: 'var(--adm-text)', fontWeight: 600 }}>
        Quick Actions
      </h2>
      <div className="space-y-1">
        {ACTIONS.map(a => (
          <Link
            key={a.href}
            href={a.href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
            style={{ color: 'var(--adm-text)', borderRadius: 'var(--adm-radius)' }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = 'rgba(253,123,65,.10)';
              e.currentTarget.style.color = 'var(--adm-accent)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--adm-text)';
            }}
          >
            <i className={`fi ${a.icon} text-base flex-shrink-0`} style={{ width: 18, textAlign: 'center' }} />
            {a.label}
            <i className="fi fi-rr-angle-right text-xs ml-auto opacity-40" />
          </Link>
        ))}
      </div>
    </div>
  );
}

// ─── RecentActivity ───────────────────────────────────────────────────────────
const ACTIVITY_ICONS: Record<string, { icon: string; color: string }> = {
  application_approved:  { icon: 'fi-rr-check-circle', color: '#58B884' },
  application_submitted: { icon: 'fi-rr-document',     color: '#FD7B41' },
  application_rejected:  { icon: 'fi-rr-ban',          color: '#ff5630' },
  field_created:         { icon: 'fi-rr-briefcase',    color: '#EDBF9B' },
};

function formatTimeAgo(ts: string) {
  const diff = Date.now() - new Date(ts).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)  return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function RecentActivity({ activities }: { activities: Activity[] }) {
  return (
    <div
      className="rounded-2xl p-5"
      style={{
        backgroundColor: 'var(--adm-surface)',
        boxShadow: 'var(--adm-shadow-card)',
        borderRadius: 'var(--adm-radius-card)',
      }}
    >
      <h2 className="text-base font-semibold mb-4" style={{ color: 'var(--adm-text)', fontWeight: 600 }}>
        Recent Activity
      </h2>

      {activities.length === 0 ? (
        <div className="py-10 text-center text-sm" style={{ color: 'var(--")' }}>
          No recent activity
        </div>
      ) : (
        <div className="space-y-1">
          {activities.map(a => {
            const cfg = ACTIVITY_ICONS[a.type] ?? { icon: 'fi-rr-info', color: '#637381' };
            return (
              <div
                key={a.id}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
                style={{ borderRadius: 'var(--adm-radius)' }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${cfg.color}1a` }}
                >
                  <i className={`fi ${cfg.icon} text-sm`} style={{ color: cfg.color }} />
                </div>
                <p className="flex-1 text-sm min-w-0 truncate" style={{ color: 'var(--adm-text)' }}>
                  {a.description}
                </p>
                <span className="text-xs flex-shrink-0" style={{ color: 'var(--")' }}>
                  {formatTimeAgo(a.timestamp)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
