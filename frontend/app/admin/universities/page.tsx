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
  card: { backgroundColor: 'var(--adm-surface)', border: '1px solid var(--adm-border)', borderRadius: 'var(--adm-radius-card)' } as React.CSSProperties,
  input: { backgroundColor: 'var(--adm-bg)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)', borderRadius: 8, width: '100%', padding: '8px 12px', fontSize: 14, outline: 'none' } as React.CSSProperties,
  textPrimary: { color: 'var(--adm-text)' } as React.CSSProperties,
  textMuted: { color: 'var(--adm-text-muted)' } as React.CSSProperties,
  border: { borderColor: 'var(--adm-border)' } as React.CSSProperties,
  btnPrimary: { backgroundColor: 'var(--adm-accent)', color: '#18191B', borderRadius: 8, padding: '8px 16px', fontSize: 14, fontWeight: 500, border: 'none', cursor: 'pointer' } as React.CSSProperties,
  btnOutline: { border: '1px solid var(--adm-border)', color: 'var(--adm-text-muted)', borderRadius: 8, padding: '6px 12px', fontSize: 12, fontWeight: 500, backgroundColor: 'transparent', cursor: 'pointer' } as React.CSSProperties,
  btnDanger: { border: '1px solid rgba(224,90,71,.35)', color: 'var(--adm-red)', borderRadius: 8, padding: '6px 12px', fontSize: 12, fontWeight: 500, backgroundColor: 'transparent', cursor: 'pointer' } as React.CSSProperties,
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
    <AdminLayout title="Universities" description="Manage university records and verification status">
      {error && <div className="rounded-lg p-3 text-sm" style={{ backgroundColor: 'rgba(224,90,71,.1)', border: '1px solid rgba(224,90,71,.28)', color: 'var(--adm-red)' }}>{error}</div>}

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-5xl">
          <div className="rounded-xl p-5 flex flex-col gap-3" style={S.card}>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--adm-accent)' }} aria-hidden="true" />
              <p className="text-xs font-medium" style={S.textMuted}>Total universities</p>
            </div>
            <p className="text-3xl font-medium tracking-tight tabular-nums leading-none" style={S.textPrimary}>{stats.totalUniversities.toLocaleString()}</p>
          </div>
          <div className="rounded-xl p-5 flex flex-col gap-3" style={S.card}>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--adm-green)' }} aria-hidden="true" />
              <p className="text-xs font-medium" style={S.textMuted}>Verified universities</p>
            </div>
            <p className="text-3xl font-medium tracking-tight tabular-nums leading-none" style={S.textPrimary}>{stats.verifiedUniversities.toLocaleString()}</p>
          </div>
        </div>
      )}

      <div className="rounded-xl p-5 max-w-5xl" style={S.card}>
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-5">
          <div className="relative max-w-sm w-full">
            <i className="fi fi-rr-search absolute left-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none" style={S.textMuted} />
            <input type="text" placeholder="Search universities" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ ...S.input, paddingLeft: 34 }} />
          </div>
          <button onClick={() => setShowAddModal(true)} style={S.btnPrimary}>Add university</button>
        </div>

        {loading ? (
          <p className="text-center py-8 text-sm" style={S.textMuted}>Loading…</p>
        ) : universities.length === 0 ? (
          <p className="text-center py-8 text-sm" style={S.textMuted}>No universities found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead><tr style={S.thRow}>
                {['Name','Code','Contact email','Verified','Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium" style={S.textMuted}>{h}</th>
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
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50 mobile-sheet-backdrop" style={{ backgroundColor: 'rgba(0,0,0,.6)' }}>
          <div className="rounded-xl w-full max-w-md mobile-sheet overflow-y-auto" style={{ backgroundColor: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}>
            <div className="flex justify-center pt-2.5 pb-1 md:hidden" aria-hidden="true">
              <span className="h-1 w-10 rounded-full" style={{ backgroundColor: 'var(--adm-border-strong)' }} />
            </div>
            <div className="px-6 py-4" style={{ borderBottom: '1px solid var(--adm-border)' }}>
              <h3 className="text-sm font-medium" style={S.textPrimary}>{editingUniversity ? 'Edit university' : 'Add university'}</h3>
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
