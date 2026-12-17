"use client";

import { useEffect, useState } from 'react';
import api from '../../../lib/api';
import AdminLayout from '@/components/AdminLayout';

interface Announcement {
  _id: string; title: string; content: string;
  type: 'info' | 'warning' | 'success' | 'error';
  priority: 'low' | 'medium' | 'high';
  active: boolean; createdAt: string; updatedAt: string;
  createdBy?: { name: string };
}

const S = {
  card: { backgroundColor: 'var(--adm-surface)', boxShadow: 'var(--adm-shadow-card)', borderRadius: 16 } as React.CSSProperties,
  textPrimary: { color: 'var(--adm-text)' } as React.CSSProperties,
  textMuted: { color: 'var(--adm-text-muted)' } as React.CSSProperties,
  input: { backgroundColor: 'var(--adm-bg)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)', borderRadius: 8, width: '100%', padding: '8px 12px', fontSize: 14, outline: 'none' } as React.CSSProperties,
  btnPrimary: { backgroundColor: 'var(--adm-accent)', color: '#202225', borderRadius: 8, padding: '8px 16px', fontSize: 14, fontWeight: 500, border: 'none', cursor: 'pointer' } as React.CSSProperties,
  btnOutline: { border: '1px solid var(--adm-border)', color: 'var(--adm-text-muted)', borderRadius: 8, padding: '8px 16px', fontSize: 14, fontWeight: 500, backgroundColor: 'transparent', cursor: 'pointer' } as React.CSSProperties,
};

const TYPE_ACCENT: Record<string, string> = { info: '#FD7B41', warning: '#EDBF9B', success: '#58B884', error: '#ff5630' };
const PRI_COLOR: Record<string, string> = { high: '#ff5630', medium: '#EDBF9B', low: '#58B884' };

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ title: '', content: '', type: 'info' as Announcement['type'], priority: 'medium' as Announcement['priority'], active: true });
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => { fetchAnnouncements(); }, []);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const r = await api.get('/announcements/admin/all');
      setAnnouncements(r.data.announcements);
    } catch (e: any) { setError(e?.response?.data?.error || e.message || 'Failed to load'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) await api.put(`/announcements/${editingId}`, formData);
      else await api.post('/announcements', formData);
      const msg = editingId ? 'Updated successfully.' : 'Created successfully.';
      resetForm(); fetchAnnouncements();
      setSuccessMessage(msg); setTimeout(() => setSuccessMessage(null), 3000);
    } catch (e: any) { setError(e?.response?.data?.error || e.message || 'Failed to save'); }
  };

  const handleEdit = (a: Announcement) => {
    setFormData({ title: a.title, content: a.content, type: a.type, priority: a.priority, active: a.active });
    setEditingId(a._id); setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/announcements/${id}`);
      fetchAnnouncements();
      setSuccessMessage('Deleted.'); setTimeout(() => setSuccessMessage(null), 3000);
    } catch (e: any) { setError(e?.response?.data?.error || e.message || 'Failed to delete'); }
  };

  const resetForm = () => {
    setFormData({ title: '', content: '', type: 'info', priority: 'medium', active: true });
    setEditingId(null); setShowForm(false);
  };

  return (
    <AdminLayout title="Announcements Management" description="Create and manage announcements for students and users.">
      {successMessage && (
        <div className="rounded-lg p-3 text-sm" style={{ backgroundColor: 'rgba(88,184,132,.12)', border: '1px solid rgba(88,184,132,.3)', color: 'var(--adm-green)' }}>{successMessage}</div>
      )}
      {error && (
        <div className="rounded-lg p-3 text-sm flex items-center justify-between" style={{ backgroundColor: 'rgba(255,86,48,.12)', border: '1px solid rgba(255,86,48,.3)', color: '#ff5630' }}>
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-4"><i className="fi fi-rr-cross text-xs" /></button>
        </div>
      )}

      {/* Create/Edit Form */}
      {showForm && (
        <div className="rounded-2xl p-5" style={S.card}>
          <h2 className="text-base font-semibold mb-4" style={S.textPrimary}>
            {editingId ? 'Edit Announcement' : 'New Announcement'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={S.textMuted}>Title *</label>
              <input type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} style={S.input} placeholder="Announcement title…" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={S.textMuted}>Content *</label>
              <textarea value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })} style={{ ...S.input, padding: '10px 12px', resize: 'vertical' }} rows={4} placeholder="Announcement content…" required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Type', key: 'type', options: ['info','warning','success','error'] },
                { label: 'Priority', key: 'priority', options: ['low','medium','high'] },
                { label: 'Status', key: '_active', options: ['active','inactive'] },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-medium mb-1" style={S.textMuted}>{f.label}</label>
                  <select
                    value={f.key === '_active' ? (formData.active ? 'active' : 'inactive') : (formData as any)[f.key]}
                    onChange={e => {
                      if (f.key === '_active') setFormData({ ...formData, active: e.target.value === 'active' });
                      else setFormData({ ...formData, [f.key]: e.target.value });
                    }}
                    style={S.input}
                  >
                    {f.options.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" style={S.btnPrimary}>{editingId ? 'Update' : 'Create'}</button>
              <button type="button" onClick={resetForm} style={S.btnOutline}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      <div className="rounded-2xl p-5" style={S.card}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold" style={S.textPrimary}>All Announcements</h2>
          <button onClick={() => setShowForm(!showForm)} style={S.btnPrimary}>{showForm ? 'Cancel' : 'New Announcement'}</button>
        </div>

        {loading ? (
          <p className="text-center py-8 text-sm" style={S.textMuted}>Loading…</p>
        ) : announcements.length === 0 ? (
          <p className="text-center py-8 text-sm" style={S.textMuted}>No announcements found</p>
        ) : (
          <div className="space-y-3">
            {announcements.map(a => {
              const accent = TYPE_ACCENT[a.type] || '#637381';
              return (
                <div key={a._id} className="rounded-xl p-4" style={{ border: `1px solid ${accent}33`, backgroundColor: `${accent}0d` }}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="text-sm font-semibold" style={S.textPrimary}>{a.title}</h3>
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: `${PRI_COLOR[a.priority]}1a`, color: PRI_COLOR[a.priority] }}>{a.priority}</span>
                        {!a.active && <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(99,115,129,.2)', color: 'var(--adm-text-muted)' }}>Inactive</span>}
                      </div>
                      <p className="text-sm mb-2" style={S.textMuted}>{a.content}</p>
                      <p className="text-xs" style={{ color: 'var(--adm-text-dim)' }}>{new Date(a.createdAt).toLocaleString()}{a.createdBy && ` · ${a.createdBy.name}`}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => handleEdit(a)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--adm-text-muted)', padding: 4 }}>
                        <i className="fi fi-rr-edit text-sm" />
                      </button>
                      <button onClick={() => handleDelete(a._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ff5630', padding: 4 }}>
                        <i className="fi fi-rr-trash text-sm" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
