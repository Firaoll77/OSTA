"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import AdminLayout from "@/components/AdminLayout";

type User = { id: string; name: string; email: string; role: string; phone?: string };

const S = {
  card: { backgroundColor: 'var(--adm-surface)', boxShadow: 'var(--adm-shadow-card)', borderRadius: 16 } as React.CSSProperties,
  textPrimary: { color: 'var(--adm-text)' } as React.CSSProperties,
  textMuted: { color: 'var(--adm-text-muted)' } as React.CSSProperties,
  input: { backgroundColor: 'var(--adm-bg)', border: '1px solid var(--adm-border)', color: 'var(--adm-text)', borderRadius: 8, width: '100%', padding: '8px 12px', fontSize: 14, outline: 'none' } as React.CSSProperties,
  inputDisabled: { backgroundColor: 'rgba(255,255,255,.04)', border: '1px solid var(--adm-border)', color: 'var(--adm-text-muted)', borderRadius: 8, width: '100%', padding: '8px 12px', fontSize: 14, outline: 'none' } as React.CSSProperties,
  btnPrimary: { backgroundColor: 'var(--adm-accent)', color: '#202225', borderRadius: 8, padding: '8px 20px', fontSize: 14, fontWeight: 500, border: 'none', cursor: 'pointer' } as React.CSSProperties,
};

export default function AdminProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    try {
      const uStr = localStorage.getItem('user');
      if (uStr) {
        const u = JSON.parse(uStr);
        setUser(u); setName(u.name || ''); setEmail(u.email || ''); setPhone(u.phone || '');
      }
    } catch {}
  }, []);

  const show = (type: 'ok' | 'err', msg: string) => {
    if (type === 'ok') { setSuccess(msg); setError(null); setTimeout(() => setSuccess(null), 3000); }
    else { setError(msg); setSuccess(null); }
  };

  const updateProfile = async () => {
    if (!name.trim() || !email.trim()) { show('err', 'Name and email are required'); return; }
    try {
      setLoading(true);
      const data = { name: name.trim(), email: email.trim(), phone: phone.trim() || undefined };
      await api.put('/auth/profile', data);
      const updated = { ...user!, ...data };
      localStorage.setItem('user', JSON.stringify(updated)); setUser(updated);
      show('ok', 'Profile updated successfully.');
    } catch (e: any) { show('err', e?.response?.data?.error || e.message || 'Failed to update profile'); }
    finally { setLoading(false); }
  };

  const changePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) { show('err', 'All password fields are required'); return; }
    if (newPassword !== confirmPassword) { show('err', 'New passwords do not match'); return; }
    if (newPassword.length < 6) { show('err', 'New password must be at least 6 characters'); return; }
    try {
      setLoading(true);
      await api.put('/auth/password', { currentPassword, newPassword });
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      show('ok', 'Password changed successfully.');
    } catch (e: any) { show('err', e?.response?.data?.error || e.message || 'Failed to change password'); }
    finally { setLoading(false); }
  };

  return (
    <AdminLayout title="Profile Settings" description="Manage your admin account information and security settings.">
      {error && <div className="rounded-lg p-3 text-sm" style={{ backgroundColor: 'rgba(255,86,48,.12)', border: '1px solid rgba(255,86,48,.3)', color: '#ff5630' }}>{error}</div>}
      {success && <div className="rounded-lg p-3 text-sm" style={{ backgroundColor: 'rgba(88,184,132,.12)', border: '1px solid rgba(88,184,132,.3)', color: 'var(--adm-green)' }}>{success}</div>}

      <div className="rounded-2xl p-5" style={S.card}>
        <h2 className="text-base font-semibold mb-4" style={S.textPrimary}>Profile Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1" style={S.textMuted}>Full Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} style={S.input} placeholder="Your full name" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={S.textMuted}>Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={S.input} placeholder="your@email.com" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={S.textMuted}>Phone Number (Optional)</label>
            <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} style={S.input} placeholder="+251…" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={S.textMuted}>Role</label>
            <input type="text" value={user?.role || ''} disabled style={S.inputDisabled} />
          </div>
        </div>
        <div className="mt-5">
          <button onClick={updateProfile} disabled={loading} style={{ ...S.btnPrimary, opacity: loading ? 0.6 : 1 }}>
            {loading ? 'Updating…' : 'Update Profile'}
          </button>
        </div>
      </div>

      <div className="rounded-2xl p-5" style={S.card}>
        <h2 className="text-base font-semibold mb-4" style={S.textPrimary}>Change Password</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1" style={S.textMuted}>Current Password</label>
            <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} style={S.input} placeholder="Enter current password" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={S.textMuted}>New Password</label>
            <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} style={S.input} placeholder="New password" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={S.textMuted}>Confirm New Password</label>
            <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} style={S.input} placeholder="Confirm new password" />
          </div>
        </div>
        <div className="mt-5">
          <button onClick={changePassword} disabled={loading} style={{ ...S.btnPrimary, opacity: loading ? 0.6 : 1 }}>
            {loading ? 'Changing…' : 'Change Password'}
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}
