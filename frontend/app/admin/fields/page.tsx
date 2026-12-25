"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { getErrorMessage } from "@/lib/error-handler";
import { Field } from "@/types";
import AdminLayout from "@/components/AdminLayout";

const S = {
  card: { backgroundColor: 'var(--adm-surface)', border: '1px solid var(--adm-border)', borderRadius: 'var(--adm-radius-card)' } as React.CSSProperties,
  textPrimary: { color: 'var(--adm-text)' } as React.CSSProperties,
  textMuted: { color: 'var(--adm-text-muted)' } as React.CSSProperties,
  input: { backgroundColor: 'var(--adm-bg)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)', borderRadius: 8, width: '100%', padding: '8px 12px', fontSize: 14, outline: 'none' } as React.CSSProperties,
  thRow: { backgroundColor: 'var(--adm-bg)', borderBottom: '1px solid var(--adm-border)' } as React.CSSProperties,
  tr: { borderBottom: '1px solid var(--adm-border)' } as React.CSSProperties,
  btnPrimary: { backgroundColor: 'var(--adm-accent)', color: '#18191B', borderRadius: 8, padding: '8px 18px', fontSize: 14, fontWeight: 500, border: 'none', cursor: 'pointer' } as React.CSSProperties,
};

export default function AdminFieldsPage() {
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [quota, setQuota] = useState<number>(0);
  const [startDate, setStartDate] = useState<string>('');
  const [active, setActive] = useState<boolean>(true);
  const [showStudentsModal, setShowStudentsModal] = useState(false);
  const [selectedField, setSelectedField] = useState<Field | null>(null);
  const [fieldStudents, setFieldStudents] = useState<any[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get('/fields/admin');
      setFields(res.data?.fields || []); setError(null);
    } catch (e: any) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const addField = async () => {
    try {
      await api.post('/fields', { name, description, quota, startDate: startDate || undefined, active });
      setName(''); setDescription(''); setQuota(0); setStartDate(''); setActive(true);
      await load();
    } catch (e: any) { alert(getErrorMessage(e)); }
  };

  const updateField = async (id: string, patch: Partial<Field>) => {
    try { await api.put(`/fields/${id}`, patch); await load(); }
    catch (e: any) { alert(getErrorMessage(e)); }
  };

  const deleteField = async (id: string) => {
    if (!confirm('Delete this field?')) return;
    try { await api.delete(`/fields/${id}`); await load(); }
    catch (e: any) { alert(getErrorMessage(e)); }
  };

  const viewFieldStudents = async (field: any) => {
    setSelectedField(field); setLoadingStudents(true); setShowStudentsModal(true);
    try {
      const res = await api.get(`/fields/${field._id}/students`);
      setFieldStudents(res.data?.students || []);
    } catch (e: any) { alert(e?.response?.data?.error || e.message || 'Failed to load'); setFieldStudents([]); }
    finally { setLoadingStudents(false); }
  };

  const downloadFieldStudents = async (field: any) => {
    try {
      const r = await api.get(`/fields/${field._id}/students/download`, { responseType: 'blob' });
      const url = URL.createObjectURL(r.data as Blob);
      const a = document.createElement('a'); a.href = url; a.download = `${field.name.replace(/[^a-zA-Z0-9]/g,'_')}_students.csv`;
      document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    } catch (e: any) { alert(e.message || 'Download failed'); }
  };

  return (
    <AdminLayout title="Internship fields" description="Manage internship fields, quotas, and student assignments">
      {error && <div className="rounded-lg p-3 text-sm" style={{ backgroundColor: 'rgba(224,90,71,.1)', border: '1px solid rgba(224,90,71,.28)', color: 'var(--adm-red)' }}>{error}</div>}

      {/* Add Field form */}
      <div className="rounded-xl p-5 max-w-5xl" style={S.card}>
        <h2 className="text-sm font-medium mb-4" style={S.textPrimary}>Add new field</h2>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-6">
            <label className="block text-xs font-medium mb-1.5" style={S.textMuted}>Name</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Software Engineering" style={S.input} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1.5" style={S.textMuted}>Quota</label>
            <input type="number" min={0} value={quota} onChange={e => setQuota(parseInt(e.target.value || '0', 10))} style={{ ...S.input, fontVariantNumeric: 'tabular-nums' }} />
          </div>
          <div className="sm:col-span-4">
            <label className="block text-xs font-medium mb-1.5" style={S.textMuted}>Start date</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} style={S.input} />
          </div>
          <div className="sm:col-span-12">
            <label className="block text-xs font-medium mb-1.5" style={S.textMuted}>Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder="Brief overview of what interns will work on" style={{ ...S.input, resize: 'vertical' }} />
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 mt-4 pt-4 border-t" style={{ borderColor: 'var(--adm-border)' }}>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} className="h-4 w-4 rounded accent-[#FD7B41]" />
            <span className="text-sm font-medium" style={S.textPrimary}>Active</span>
          </label>
          <button onClick={addField} style={S.btnPrimary}>Add field</button>
        </div>
      </div>

      {/* Fields table */}
      <div className="rounded-xl p-5 max-w-5xl" style={S.card}>
        <h2 className="text-sm font-medium mb-4" style={S.textPrimary}>All fields</h2>
        {loading && <p className="text-center py-8 text-sm" style={S.textMuted}>Loading…</p>}
        {!loading && fields.length === 0 && <p className="text-center py-8 text-sm" style={S.textMuted}>No fields found</p>}
        {!loading && fields.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead><tr style={S.thRow}>
                {['Name','Description','Quota','Assigned','Active','Start date','Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium whitespace-nowrap" style={S.textMuted}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {fields.map((f: any) => (
                  <tr key={f._id} style={S.tr}>
                    <td className="px-4 py-4 font-medium" style={S.textPrimary}>{f.name}</td>
                    <td className="px-4 py-4 max-w-[180px]"><span className="line-clamp-2 text-sm" style={S.textMuted}>{f.description || '—'}</span></td>
                    <td className="px-4 py-4" style={S.textMuted}>{f.quota}</td>
                    <td className="px-4 py-4" style={S.textMuted}>{f.assignedCount || 0}</td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                            style={f.active ? { backgroundColor: 'rgba(88,184,132,.15)', color: 'var(--adm-green)' } : { backgroundColor: 'rgba(99,115,129,.15)', color: 'var(--adm-text-muted)' }}>
                        {f.active ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap" style={S.textMuted}>{f.startDate ? new Date(f.startDate).toLocaleDateString() : '—'}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button onClick={() => viewFieldStudents(f)} className="text-xs font-medium px-2 py-1 rounded-lg" style={{ border: '1px solid var(--adm-border)', color: 'var(--adm-text-muted)', borderRadius: 6 }}>View Students</button>
                        <button onClick={() => downloadFieldStudents(f)} className="text-xs font-medium px-2 py-1 rounded-lg inline-flex items-center gap-1" style={{ border: '1px solid rgba(88,184,132,.4)', color: 'var(--adm-green)', borderRadius: 6 }}>
                          <i className="fi fi-rr-download text-xs" /> CSV
                        </button>
                        <button onClick={() => updateField(f._id, { active: !f.active })} className="text-xs font-medium px-2 py-1 rounded-lg" style={{ border: '1px solid var(--adm-border)', color: 'var(--adm-text-muted)', borderRadius: 6 }}>{f.active ? 'Deactivate' : 'Activate'}</button>
                        <button onClick={() => deleteField(f._id)} className="text-xs font-medium px-2 py-1 rounded-lg" style={{ border: '1px solid rgba(255,86,48,.4)', color: '#ff5630', borderRadius: 6 }}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Students Modal — bottom sheet on phones */}
      {showStudentsModal && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50 mobile-sheet-backdrop" style={{ backgroundColor: 'rgba(0,0,0,.6)' }}>
          <div className="rounded-2xl w-full max-w-4xl max-h-[80vh] flex flex-col overflow-hidden mobile-sheet" style={{ backgroundColor: 'var(--adm-surface)', border: '1px solid var(--adm-border)' }}>
            <div className="flex justify-center pt-2.5 pb-1 md:hidden flex-shrink-0" aria-hidden="true">
              <span className="h-1 w-10 rounded-full" style={{ backgroundColor: 'var(--adm-border-strong)' }} />
            </div>
            <div className="px-6 py-4 flex items-center justify-between flex-shrink-0" style={{ borderBottom: '1px solid var(--adm-border)' }}>
              <h3 className="text-base font-semibold" style={S.textPrimary}>Students — {selectedField?.name}</h3>
              <div className="flex items-center gap-3">
                <button onClick={() => selectedField && downloadFieldStudents(selectedField)} className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-lg" style={{ backgroundColor: 'rgba(88,184,132,.2)', color: 'var(--adm-green)', border: '1px solid rgba(88,184,132,.3)', borderRadius: 8 }}>
                  <i className="fi fi-rr-download text-xs" /> Download CSV
                </button>
                <button onClick={() => setShowStudentsModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--adm-text-muted)' }}>
                  <i className="fi fi-rr-cross text-sm" />
                </button>
              </div>
            </div>
            <div className="p-6 overflow-auto flex-1">
              {loadingStudents ? (
                <p className="text-center py-8 text-sm" style={S.textMuted}>Loading…</p>
              ) : fieldStudents.length === 0 ? (
                <p className="text-center py-8 text-sm" style={S.textMuted}>No students assigned to this field.</p>
              ) : (
                <table className="min-w-full text-sm">
                  <thead><tr style={S.thRow}>
                    {['Name','Student ID','Email','University'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest" style={S.textMuted}>{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {fieldStudents.map((s: any) => (
                      <tr key={s._id} style={S.tr}>
                        <td className="px-4 py-3" style={S.textPrimary}>{s.name}</td>
                        <td className="px-4 py-3 font-mono text-xs" style={S.textMuted}>{s.studentId}</td>
                        <td className="px-4 py-3" style={S.textMuted}>{s.email}</td>
                        <td className="px-4 py-3" style={S.textMuted}>{s.universityId?.name || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
