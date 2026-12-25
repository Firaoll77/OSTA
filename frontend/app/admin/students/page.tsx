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
  card: { backgroundColor: 'var(--adm-surface)', border: '1px solid var(--adm-border)', borderRadius: 'var(--adm-radius-card)' } as React.CSSProperties,
  textPrimary: { color: 'var(--adm-text)' } as React.CSSProperties,
  textMuted: { color: 'var(--adm-text-muted)' } as React.CSSProperties,
  thRow: { backgroundColor: 'var(--adm-bg)', borderBottom: '1px solid var(--adm-border)' } as React.CSSProperties,
  tr: { borderBottom: '1px solid var(--adm-border)' } as React.CSSProperties,
  input: { backgroundColor: 'var(--adm-bg)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)', borderRadius: 8, width: '100%', padding: '8px 12px', fontSize: 14, outline: 'none' } as React.CSSProperties,
};

const STAT_CARDS = [
  { key: 'totalStudents',            label: 'Total students',    dot: '#FD7B41' },
  { key: 'activeStudents',           label: 'Active students',   dot: '#58B884' },
  { key: 'studentsWithApplications', label: 'With applications', dot: '#EDBF9B' },
  { key: 'recentRegistrations',      label: 'Recent (30 days)',  dot: '#B5B3B0' },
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
    <AdminLayout title="Students" description="Manage student accounts and status">
      {error && <div className="rounded-lg p-3 text-sm" style={{ backgroundColor: 'rgba(224,90,71,.1)', border: '1px solid rgba(224,90,71,.28)', color: 'var(--adm-red)' }}>{error}</div>}

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STAT_CARDS.map(sc => (
            <div key={sc.key} className="rounded-xl p-5 flex flex-col gap-3" style={S.card}>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: sc.dot }} aria-hidden="true" />
                <p className="text-xs font-medium" style={S.textMuted}>{sc.label}</p>
              </div>
              <p className="text-3xl font-medium tracking-tight tabular-nums leading-none" style={S.textPrimary}>
                {Number((stats as any)[sc.key] ?? 0).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-xl p-5" style={S.card}>
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-5">
          <div className="relative max-w-sm w-full">
            <i className="fi fi-rr-search absolute left-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none" style={S.textMuted} />
            <input type="text" placeholder="Search students" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ ...S.input, paddingLeft: 36 }} />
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
                  <th key={h} className="px-6 py-3 text-left text-xs font-medium" style={S.textMuted}>{h}</th>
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
