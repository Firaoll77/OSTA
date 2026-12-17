"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import AdminLayout from "@/components/AdminLayout";

const S = {
  card: { backgroundColor: 'var(--adm-surface)', boxShadow: 'var(--adm-shadow-card)', borderRadius: 16 } as React.CSSProperties,
  textPrimary: { color: 'var(--adm-text)' } as React.CSSProperties,
  textMuted: { color: 'var(--adm-text-muted)' } as React.CSSProperties,
  input: { backgroundColor: 'var(--adm-bg)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)', borderRadius: 8, width: '100%', padding: '8px 12px', fontSize: 14, outline: 'none' } as React.CSSProperties,
  infoBox: { backgroundColor: 'rgba(255,255,255,.04)', border: '1px solid var(--adm-border)', borderRadius: 8, padding: '10px 14px' } as React.CSSProperties,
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
    <AdminLayout title="System Settings" description="Control application status and system-wide settings.">
      {message && (
        <div className="rounded-lg p-3 text-sm" style={{ backgroundColor: message.ok ? 'rgba(88,184,132,.12)' : 'rgba(255,86,48,.12)', border: `1px solid ${message.ok ? 'rgba(88,184,132,.3)' : 'rgba(255,86,48,.3)'}`, color: message.ok ? 'var(--adm-green)' : '#ff5630' }}>
          {message.text}
        </div>
      )}

      {/* Application Status */}
      <div className="rounded-2xl p-5" style={S.card}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold" style={S.textPrimary}>Application Status</h3>
            <p className="text-sm mt-0.5" style={S.textMuted}>Control whether students can submit new applications</p>
          </div>
          <i className="fi fi-rr-document text-xl" style={{ color: 'var(--adm-text-muted)' }} />
        </div>
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => updateSetting('applications_open', true)}
            disabled={saving || loading}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-opacity"
            style={{ backgroundColor: settings.applications_open ? 'var(--adm-green)' : 'rgba(99,115,129,.2)', color: settings.applications_open ? '#fff' : 'var(--adm-text-muted)', borderRadius: 8, opacity: saving ? 0.6 : 1, border: 'none', cursor: 'pointer' }}
          >
            Open
          </button>
          <button
            onClick={() => updateSetting('applications_open', false)}
            disabled={saving || loading}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-opacity"
            style={{ backgroundColor: !settings.applications_open ? '#ff5630' : 'rgba(99,115,129,.2)', color: !settings.applications_open ? '#fff' : 'var(--adm-text-muted)', borderRadius: 8, opacity: saving ? 0.6 : 1, border: 'none', cursor: 'pointer' }}
          >
            Closed
          </button>
        </div>
        <div style={S.infoBox}>
          <p className="text-sm" style={S.textMuted}>
            Current Status: <span className="font-semibold" style={{ color: settings.applications_open ? 'var(--adm-green)' : '#ff5630' }}>
              {loading ? '…' : (settings.applications_open ? 'Open' : 'Closed')}
            </span>
          </p>
        </div>
      </div>

      {/* Application Deadline */}
      <div className="rounded-2xl p-5" style={S.card}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold" style={S.textPrimary}>Application Deadline</h3>
            <p className="text-sm mt-0.5" style={S.textMuted}>Set the final deadline for application submissions</p>
          </div>
          <i className="fi fi-rr-calendar text-xl" style={{ color: 'var(--adm-text-muted)' }} />
        </div>
        <input
          type="datetime-local"
          value={settings.application_deadline ? new Date(settings.application_deadline).toISOString().slice(0, 16) : ''}
          onChange={e => updateSetting('application_deadline', new Date(e.target.value).toISOString())}
          disabled={saving || loading}
          style={{ ...S.input, opacity: saving ? 0.6 : 1 }}
        />
        <div className="mt-3" style={S.infoBox}>
          <p className="text-sm" style={S.textMuted}>
            Current Deadline: <span className="font-semibold" style={S.textPrimary}>
              {loading ? '…' : new Date(settings.application_deadline).toLocaleString()}
            </span>
          </p>
        </div>
      </div>

      {/* Initialize Settings */}
      <div className="rounded-2xl p-5" style={S.card}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold" style={S.textPrimary}>Initialize Default Settings</h3>
            <p className="text-sm mt-0.5" style={S.textMuted}>Reset settings to default values</p>
          </div>
          <i className="fi fi-rr-refresh text-xl" style={{ color: 'var(--adm-text-muted)' }} />
        </div>
        <button
          onClick={initializeSettings}
          disabled={saving}
          className="text-sm font-medium px-4 py-2 rounded-lg"
          style={{ backgroundColor: 'var(--adm-accent)', color: '#202225', borderRadius: 8, border: 'none', cursor: 'pointer', opacity: saving ? 0.6 : 1 }}
        >
          {saving ? 'Initializing…' : 'Initialize Settings'}
        </button>
      </div>
    </AdminLayout>
  );
}
