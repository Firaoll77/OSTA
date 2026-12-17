"use client";

import { useEffect, useState } from 'react';
import api from '../../../lib/api';
import { University } from '@/types';
import AdminLayout from '@/components/AdminLayout';

interface UniversityStats {
  totalUniversities: number;
  verifiedUniversities: number;
}

const S = {
  card: { backgroundColor: 'var(--adm-surface)', boxShadow: 'var(--adm-shadow-card)', borderRadius: 16 } as React.CSSProperties,
  input: { backgroundColor: 'var(--adm-bg)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)', borderRadius: 8, width: '100%', padding: '8px 12px', fontSize: 14, outline: 'none' } as React.CSSProperties,
  textPrimary: { color: 'var(--adm-text)' } as React.CSSProperties,
  textMuted: { color: 'var(--adm-text-muted)' } as React.CSSProperties,
  border: { borderColor: 'var(--adm-border)' } as React.CSSProperties,
  btnPrimary: { backgroundColor: 'var(--adm-accent)', color: '#202225', borderRadius: 8, padding: '8px 16px', fontSize: 14, fontWeight: 500, border: 'none', cursor: 'pointer' } as React.CSSProperties,
  btnOutline: { border: '1px solid var(--adm-border)', color: 'var(--adm-text-muted)', borderRadius: 8, padding: '6px 12px', fontSize: 12, fontWeight: 500, backgroundColor: 'transparent', cursor: 'pointer' } as React.CSSProperties,
  btnDanger: { border: '1px solid rgba(255,86,48,.4)', color: '#ff5630', borderRadius: 8, padding: '6px 12px', fontSize: 12, fontWeight: 500, backgroundColor: 'transparent', cursor: 'pointer' } as React.CSSProperties,
  thRow: { backgroundColor: 'var(--adm-bg)', borderBottom: '1px solid var(--adm-border)' } as React.CSSProperties,
  tr: { borderBottom: '1px solid var(--adm-border)' } as React.CSSProperties,
};

export default function AdminUniversitiesPage() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [stats, setStats] = useState<UniversityStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUniversity, setEditingUniversity] = useState<University | null>(null);
  const [formData, setFormData] = useState({ name: '', code: '', contactEmail: '', contactPhone: '', verified: false });

  useEffect(() => { fetchUniversities(); fetchStats(); }, []);
  useEffect(() => {
    const t = setTimeout(() => { if (!loading) fetchUniversities(); }, 300);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const fetchUniversities = async () => {
    try {
      const r = await api.get(`/universities?search=${encodeURIComponent(searchTerm)}`);
      setUniversities(r.data.universities);
    } catch (e: any) { setError(e?.response?.data?.error || e.message || 'Failed to load'); }
    finally { setLoading(false); }
  };
  const fetchStats = async () => {
    try { const r = await api.get('/universities/stats'); setStats(r.data); } catch {}
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(null);
    try {
      if (editingUniversity) await api.put(`/universities/${editingUniversity._id}`, formData);
      else await api.post('/universities', formData);
      resetForm(); fetchUniversities(); fetchStats();
    } catch (e: any) { setError(e?.response?.data?.error || e.message || 'Failed to save'); }
  };
  const handleEdit = (u: University) => {
    setEditingUniversity(u);
    setFormData({ name: u.name, code: u.code, contactEmail: u.contactEmail || '', contactPhone: u.contactPhone || '', verified: u.verified });
    setShowAddModal(true);
  };
  const handleDelete = async (id: string) => {
    if (!confirm('Delete this university?')) return;
    try { await api.delete(`/universities/${id}`); fetchUniversities(); fetchStats(); }
    catch (e: any) { setError(e?.response?.data?.error || e.message || 'Failed to delete'); }
  };
  const resetForm = () => {
    setFormData({ name: '', code: '', contactEmail: '', contactPhone: '', verified: false });
    setEditingUniversity(null); setShowAddModal(false); setError(null);
  };

  return (
    <AdminLayout title="Universities Management" description="Manage university information and verification status.">
      {error && <div className="rounded-lg p-3 text-sm" style={{ backgroundColor: 'rgba(255,86,48,.12)', border: '1px solid rgba(255,86,48,.3)', color: '#ff5630' }}>{error}</div>}

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl p-5 flex items-center justify-between" style={S.card}>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={S.textMuted}>Total Universities</p>
              <p className="text-3xl font-semibold" style={S.textPrimary}>{stats.totalUniversities}</p>
            </div>
            <i className="fi fi-rr-graduation-cap text-2xl" style={{ color: 'var(--adm-accent)' }} />
          </div>
          <div className="rounded-2xl p-5 flex items-center justify-between" style={S.card}>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={S.textMuted}>Verified Universities</p>
              <p className="text-3xl font-semibold" style={S.textPrimary}>{stats.verifiedUniversities}</p>
            </div>
            <i className="fi fi-rr-check-circle text-2xl" style={{ color: 'var(--adm-green)' }} />
          </div>
        </div>
      )}

      <div className="rounded-2xl p-5" style={S.card}>
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-5">
          <div className="relative max-w-sm w-full">
            <i className="fi fi-rr-search absolute left-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none" style={S.textMuted} />
            <input type="text" placeholder="Search universities..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ ...S.input, paddingLeft: 36 }} />
          </div>
          <button onClick={() => setShowAddModal(true)} style={S.btnPrimary}>Add University</button>
        </div>

        {loading ? (
          <p className="text-center py-8 text-sm" style={S.textMuted}>Loading…</p>
        ) : universities.length === 0 ? (
          <p className="text-center py-8 text-sm" style={S.textMuted}>No universities found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead><tr style={S.thRow}>
                {['Name','Code','Contact Email','Verified','Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest" style={S.textMuted}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {universities.map(u => (
                  <tr key={u._id} style={S.tr}>
                    <td className="px-4 py-4 font-medium" style={S.textPrimary}>{u.name}</td>
                    <td className="px-4 py-4 font-mono text-xs" style={S.textMuted}>{u.code}</td>
                    <td className="px-4 py-4" style={S.textMuted}>{u.contactEmail || '—'}</td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                            style={u.verified ? { backgroundColor: 'rgba(88,184,132,.15)', color: 'var(--adm-green)' } : { backgroundColor: 'rgba(99,115,129,.15)', color: 'var(--adm-text-muted)' }}>
                        {u.verified ? 'Verified' : 'Unverified'}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(u)} style={S.btnOutline}>Edit</button>
                        <button onClick={() => handleDelete(u._id)} style={S.btnDanger}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50" style={{ backgroundColor: 'rgba(0,0,0,.6)' }}>
          <div className="rounded-2xl w-full max-w-md" style={{ backgroundColor: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}>
            <div className="px-6 py-4" style={{ borderBottom: '1px solid var(--adm-border)' }}>
              <h3 className="text-base font-semibold" style={S.textPrimary}>{editingUniversity ? 'Edit University' : 'Add University'}</h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {[{ label: 'Name', key: 'name', type: 'text', required: true }, { label: 'Code', key: 'code', type: 'text', required: true }, { label: 'Contact Email', key: 'contactEmail', type: 'email', required: false }, { label: 'Contact Phone', key: 'contactPhone', type: 'tel', required: false }].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-medium mb-1" style={S.textMuted}>{f.label}</label>
                  <input type={f.type} required={f.required} value={(formData as any)[f.key]} onChange={e => setFormData({ ...formData, [f.key]: e.target.value })} style={S.input} />
                </div>
              ))}
              <div className="flex items-center gap-2">
                <input type="checkbox" id="verified" checked={formData.verified} onChange={e => setFormData({ ...formData, verified: e.target.checked })} className="h-4 w-4 rounded" />
                <label htmlFor="verified" className="text-sm font-medium" style={S.textPrimary}>Verified</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={resetForm} style={{ ...S.btnOutline, flex: 1, padding: '8px' }}>Cancel</button>
                <button type="submit" style={{ ...S.btnPrimary, flex: 1 }}>{editingUniversity ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
