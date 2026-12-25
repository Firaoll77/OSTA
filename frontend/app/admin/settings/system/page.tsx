"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import AdminLayout from "@/components/AdminLayout";

const S = {
  card: { backgroundColor: 'var(--adm-surface)', border: '1px solid var(--adm-border)', borderRadius: 'var(--adm-radius-card)' } as React.CSSProperties,
  textPrimary: { color: 'var(--adm-text)' } as React.CSSProperties,
  textMuted: { color: 'var(--adm-text-muted)' } as React.CSSProperties,
  input: { backgroundColor: 'var(--adm-bg)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)', borderRadius: 8, width: '100%', padding: '8px 12px', fontSize: 14, outline: 'none' } as React.CSSProperties,
  infoBox: { backgroundColor: 'var(--adm-bg)', border: '1px solid var(--adm-border)', borderRadius: 8, padding: '10px 14px' } as React.CSSProperties,
};

export default function AdminSystemSettingsPage() {
  const [settings, setSettings] = useState({ applications_open: true, application_deadline: '2025-09-30T23:59:59.999Z' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try { const r = await api.get('/settings'); setSettings(r.data); }
      catch {}
      finally { setLoading(false); }
    };
    fetchSettings();
  }, []);

  const updateSetting = async (key: string, value: any) => {
    setSaving(true);
    try {
      await api.put(`/settings/${key}`, { value });
      setSettings(prev => ({ ...prev, [key]: value }));
      setMessage({ text: 'Settings updated.', ok: true });
    } catch { setMessage({ text: 'Failed to update settings.', ok: false }); }
    finally { setSaving(false); setTimeout(() => setMessage(null), 3000); }
  };

  const initializeSettings = async () => {
    setSaving(true);
    try { await api.post('/settings/init'); setMessage({ text: 'Default settings initialized.', ok: true }); window.location.reload(); }
    catch { setMessage({ text: 'Failed to initialize settings.', ok: false }); }
    finally { setSaving(false); setTimeout(() => setMessage(null), 3000); }
  };

  return (
    <AdminLayout title="System settings" description="Control application status and submission deadlines">
      {message && (
        <div className="rounded-lg p-3 text-sm max-w-3xl" style={{ backgroundColor: message.ok ? 'rgba(88,184,132,.1)' : 'rgba(224,90,71,.1)', border: `1px solid ${message.ok ? 'rgba(88,184,132,.28)' : 'rgba(224,90,71,.28)'}`, color: message.ok ? 'var(--adm-green)' : 'var(--adm-red)' }}>
          {message.text}
        </div>
      )}

      {/* Application Status */}
      <div className="rounded-xl p-5 max-w-3xl" style={S.card}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-medium" style={S.textPrimary}>Application status</h3>
            <p className="text-xs mt-0.5" style={S.textMuted}>Control whether students can submit new applications</p>
          </div>
          <i className="fi fi-rr-document text-base" style={{ color: 'var(--adm-text-dim)' }} aria-hidden="true" />
        </div>
        <div className="flex items-center gap-2.5 mb-4">
          <button
            onClick={() => updateSetting('applications_open', true)}
            disabled={saving || loading}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-opacity"
            style={{ backgroundColor: settings.applications_open ? 'var(--adm-green)' : 'var(--adm-bg)', color: settings.applications_open ? '#18191B' : 'var(--adm-text-muted)', border: '1px solid var(--adm-border)', opacity: saving ? 0.6 : 1, cursor: 'pointer' }}
          >
            Open
          </button>
          <button
            onClick={() => updateSetting('applications_open', false)}
            disabled={saving || loading}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-opacity"
            style={{ backgroundColor: !settings.applications_open ? 'var(--adm-red)' : 'var(--adm-bg)', color: !settings.applications_open ? '#fff' : 'var(--adm-text-muted)', border: '1px solid var(--adm-border)', opacity: saving ? 0.6 : 1, cursor: 'pointer' }}
          >
            Closed
          </button>
        </div>
        <div style={S.infoBox}>
          <p className="text-xs" style={S.textMuted}>
            Current status: <span className="font-medium" style={{ color: settings.applications_open ? 'var(--adm-green)' : 'var(--adm-red)' }}>
              {loading ? '…' : (settings.applications_open ? 'Open' : 'Closed')}
            </span>
          </p>
        </div>
      </div>

      {/* Application Deadline */}
      <div className="rounded-xl p-5 max-w-3xl" style={S.card}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-medium" style={S.textPrimary}>Application deadline</h3>
            <p className="text-xs mt-0.5" style={S.textMuted}>Final date and time for student submissions</p>
          </div>
          <i className="fi fi-rr-calendar text-base" style={{ color: 'var(--adm-text-dim)' }} aria-hidden="true" />
        </div>
        <input
          type="datetime-local"
          value={settings.application_deadline ? new Date(settings.application_deadline).toISOString().slice(0, 16) : ''}
          onChange={e => updateSetting('application_deadline', new Date(e.target.value).toISOString())}
          disabled={saving || loading}
          style={{ ...S.input, maxWidth: 320, opacity: saving ? 0.6 : 1 }}
        />
        <div className="mt-3" style={S.infoBox}>
          <p className="text-xs" style={S.textMuted}>
            Current deadline: <span className="font-mono tabular-nums font-medium" style={S.textPrimary}>
              {loading ? '…' : new Date(settings.application_deadline).toLocaleString()}
            </span>
          </p>
        </div>
      </div>

      {/* Initialize Settings */}
      <div className="rounded-xl p-5 max-w-3xl" style={S.card}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-medium" style={S.textPrimary}>Initialize default settings</h3>
            <p className="text-xs mt-0.5" style={S.textMuted}>Reset system settings back to defaults</p>
          </div>
          <i className="fi fi-rr-refresh text-base" style={{ color: 'var(--adm-text-dim)' }} aria-hidden="true" />
        </div>
        <button
          onClick={initializeSettings}
          disabled={saving}
          className="text-sm font-medium px-4 py-2 rounded-lg"
          style={{ backgroundColor: 'var(--adm-accent)', color: '#18191B', border: 'none', cursor: 'pointer', opacity: saving ? 0.6 : 1 }}
        >
          {saving ? 'Initializing…' : 'Initialize settings'}
        </button>
      </div>
    </AdminLayout>
  );
}
