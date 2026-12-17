"use client";

import { useEffect, useState } from 'react';
import api from '../../../lib/api';
import { User } from '@/types';
import AdminLayout from '@/components/AdminLayout';

interface Student extends User {
  applicationCount: number;
  latestApplication?: { _id: string; status: string; university: string; createdAt: string };
}
interface StudentStats {
  totalStudents: number;
  activeStudents: number;
  studentsWithApplications: number;
  recentRegistrations: number;
}

const S = {
  card: { backgroundColor: 'var(--adm-surface)', boxShadow: 'var(--adm-shadow-card)', borderRadius: 16 } as React.CSSProperties,
  textPrimary: { color: 'var(--adm-text)' } as React.CSSProperties,
  textMuted: { color: 'var(--adm-text-muted)' } as React.CSSProperties,
  thRow: { backgroundColor: 'var(--adm-bg)', borderBottom: '1px solid var(--adm-border)' } as React.CSSProperties,
  tr: { borderBottom: '1px solid var(--adm-border)' } as React.CSSProperties,
  input: { backgroundColor: 'var(--adm-bg)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)', borderRadius: 8, width: '100%', padding: '8px 12px', fontSize: 14, outline: 'none' } as React.CSSProperties,
};

const STAT_CARDS = [
  { key: 'totalStudents',           label: 'Total Students',    icon: 'fi-rr-users',     accent: '#FD7B41' },
  { key: 'activeStudents',          label: 'Active Students',   icon: 'fi-rr-check',     accent: '#58B884' },
  { key: 'studentsWithApplications',label: 'With Applications', icon: 'fi-rr-document',  accent: '#7635dc' },
  { key: 'recentRegistrations',     label: 'Recent (30 days)',  icon: 'fi-rr-clock',     accent: '#EDBF9B' },
];

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [stats, setStats] = useState<StudentStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => { fetchStudents(); fetchStats(); }, []);
  useEffect(() => {
    const t = setTimeout(() => { if (!loading) fetchStudents(); }, 300);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const fetchStudents = async () => {
    try {
      const r = await api.get(`/students?search=${encodeURIComponent(searchTerm)}`);
      setStudents(r.data.students);
    } catch (e: any) { setError(e?.response?.data?.error || e.message || 'Failed to load students'); }
    finally { setLoading(false); }
  };
  const fetchStats = async () => {
    try { const r = await api.get('/students/stats/overview'); setStats(r.data); } catch {}
  };
  const handleToggleStatus = async (id: string, current: boolean) => {
    try { await api.patch(`/students/${id}/status`, { active: !current }); fetchStudents(); fetchStats(); }
    catch (e: any) { setError(e?.response?.data?.error || e.message || 'Failed to update status'); }
  };
  const handleExportCSV = async () => {
    try {
      const r = await api.get('/students/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([r.data]));
      const a = document.createElement('a'); a.href = url; a.setAttribute('download', 'students.csv');
      document.body.appendChild(a); a.click(); a.remove();
    } catch (e: any) { setError(e?.response?.data?.error || e.message || 'Failed to export'); }
  };

  return (
    <AdminLayout title="Students Management" description="View and manage student accounts and their status.">
      {error && <div className="rounded-lg p-3 text-sm" style={{ backgroundColor: 'rgba(255,86,48,.12)', border: '1px solid rgba(255,86,48,.3)', color: '#ff5630' }}>{error}</div>}

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STAT_CARDS.map(sc => (
            <div key={sc.key} className="rounded-2xl p-5 flex items-center justify-between" style={S.card}>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={S.textMuted}>{sc.label}</p>
                <p className="text-3xl font-semibold" style={S.textPrimary}>{(stats as any)[sc.key]}</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${sc.accent}1a` }}>
                <i className={`fi ${sc.icon} text-lg`} style={{ color: sc.accent }} />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-2xl p-5" style={S.card}>
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-5">
          <div className="relative max-w-sm w-full">
            <i className="fi fi-rr-search absolute left-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none" style={S.textMuted} />
            <input type="text" placeholder="Search students..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ ...S.input, paddingLeft: 36 }} />
          </div>
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg"
            style={{ backgroundColor: 'var(--adm-accent)', color: '#202225', borderRadius: 8 }}
          >
            <i className="fi fi-rr-file-export text-sm" /> Export CSV
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-10" style={S.textMuted}>
            <div className="w-5 h-5 rounded-full border-2 animate-spin" style={{ borderColor: 'var(--adm-border)', borderTopColor: 'var(--adm-accent)' }} />
            <span className="text-sm">Loading…</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead><tr style={S.thRow}>
                {['Student','Status','Applications','Latest Application','Actions'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-widest" style={S.textMuted}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {students.map(s => (
                  <tr key={s._id} style={S.tr}>
                    <td className="px-6 py-4">
                      <p className="font-medium" style={S.textPrimary}>{s.name}</p>
                      <p className="text-xs mt-0.5" style={S.textMuted}>{s.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                            style={s.active ? { backgroundColor: 'rgba(88,184,132,.15)', color: 'var(--adm-green)' } : { backgroundColor: 'rgba(99,115,129,.15)', color: 'var(--adm-text-muted)' }}>
                        {s.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4" style={S.textMuted}>{s.applicationCount}</td>
                    <td className="px-6 py-4">
                      {s.latestApplication ? (
                        <div>
                          <p className="text-sm" style={S.textPrimary}>{s.latestApplication.university}</p>
                          <p className="text-xs mt-0.5" style={S.textMuted}>{s.latestApplication.status}</p>
                        </div>
                      ) : (
                        <span style={S.textMuted}>—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleStatus(s._id, s.active ?? false)}
                        className="text-xs font-medium px-3 py-1.5 rounded-lg"
                        style={{ border: '1px solid var(--adm-border)', color: 'var(--adm-text-muted)', borderRadius: 8 }}
                      >
                        {s.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {students.length === 0 && (
              <p className="text-center py-8 text-sm" style={S.textMuted}>No students found</p>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
