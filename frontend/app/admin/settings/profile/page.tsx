"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import AdminLayout from "@/components/AdminLayout";

type User = { id: string; name: string; email: string; role: string; phone?: string };
type FieldErrors = {
  name?: string;
  email?: string;
  phone?: string;
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
};

const ETHIOPIAN_PHONE_REGEX = /^(\+251|0)[79]\d{8}$/;

const S = {
  card: {
    backgroundColor: 'var(--adm-surface)',
    border: '1px solid var(--adm-border)',
    borderRadius: 'var(--adm-radius-card)',
  } as React.CSSProperties,
  textPrimary: { color: 'var(--adm-text)' } as React.CSSProperties,
  textMuted: { color: 'var(--adm-text-muted)' } as React.CSSProperties,
  input: {
    backgroundColor: 'var(--adm-bg)',
    border: '1px solid var(--adm-border)',
    color: 'var(--adm-text)',
    borderRadius: 8,
    width: '100%',
    minHeight: 44,
    padding: '10px 14px',
    fontSize: 16,
    outline: 'none',
  } as React.CSSProperties,
  inputDisabled: {
    backgroundColor: 'rgba(255,255,255,.03)',
    border: '1px solid var(--adm-border)',
    color: 'var(--adm-text-muted)',
    borderRadius: 8,
    width: '100%',
    minHeight: 44,
    padding: '10px 14px',
    fontSize: 16,
    outline: 'none',
  } as React.CSSProperties,
};

export default function AdminProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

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
        setUser(u);
        setName(u.name || '');
        setEmail(u.email || '');
        setPhone(u.phone || '');
      }
    } catch {}
  }, []);

  const flash = (type: 'ok' | 'err', text: string) => {
    setBanner({ type, text });
    if (type === 'ok') setTimeout(() => setBanner(null), 3500);
  };

  const clearError = (key: keyof FieldErrors) => {
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: FieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) errs.name = 'Enter your full name.';
    if (!trimmedEmail) errs.email = 'Enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) errs.email = 'Enter a valid email address, like name@osta.gov.et.';
    if (trimmedPhone && !ETHIOPIAN_PHONE_REGEX.test(trimmedPhone)) {
      errs.phone = 'Use an Ethiopian mobile number (+2519XXXXXXXX or 09XXXXXXXX).';
    }

    setFieldErrors((prev) => ({ ...prev, name: errs.name, email: errs.email, phone: errs.phone }));
    if (Object.keys(errs).length > 0) return;

    try {
      setProfileSaving(true);
      setBanner(null);
      const data = { name: trimmedName, email: trimmedEmail, phone: trimmedPhone || undefined };
      await api.put('/auth/profile', data);
      const updated = { ...user!, ...data };
      localStorage.setItem('user', JSON.stringify(updated));
      setUser(updated);
      flash('ok', 'Profile saved.');
    } catch (err: any) {
      const msg = err?.response?.data?.error || err.message || 'Could not save profile changes.';
      if (/email/i.test(msg)) setFieldErrors((p) => ({ ...p, email: msg }));
      else if (/phone/i.test(msg)) setFieldErrors((p) => ({ ...p, phone: msg }));
      else flash('err', msg);
    } finally {
      setProfileSaving(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: FieldErrors = {};

    if (!currentPassword) errs.currentPassword = 'Enter your current password.';
    if (!newPassword) errs.newPassword = 'Enter a new password.';
    else if (newPassword.length < 8) errs.newPassword = 'Password must be at least 8 characters.';
    if (!confirmPassword) errs.confirmPassword = 'Re-enter your new password to confirm.';
    else if (newPassword && confirmPassword !== newPassword) errs.confirmPassword = 'Passwords do not match.';

    setFieldErrors((prev) => ({
      ...prev,
      currentPassword: errs.currentPassword,
      newPassword: errs.newPassword,
      confirmPassword: errs.confirmPassword,
    }));
    if (Object.keys(errs).length > 0) return;

    try {
      setPasswordSaving(true);
      setBanner(null);
      await api.put('/auth/password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      flash('ok', 'Password updated.');
    } catch (err: any) {
      const msg = err?.response?.data?.error || err.message || 'Could not update password.';
      if (/current password/i.test(msg)) setFieldErrors((p) => ({ ...p, currentPassword: msg }));
      else if (/new password/i.test(msg)) setFieldErrors((p) => ({ ...p, newPassword: msg }));
      else flash('err', msg);
    } finally {
      setPasswordSaving(false);
    }
  };

  const inputStyle = (hasError?: boolean): React.CSSProperties => ({
    ...S.input,
    borderColor: hasError ? 'var(--adm-red)' : 'var(--adm-border)',
  });

  return (
    <AdminLayout title="Profile settings" description="Update your account details and password">
      <div className="max-w-3xl space-y-8">
        {banner && (
          <div
            role="status"
            className="rounded-lg px-4 py-3 text-base"
            style={{
              backgroundColor: banner.type === 'ok' ? 'rgba(88,184,132,.12)' : 'rgba(224,90,71,.12)',
              border: `1px solid ${banner.type === 'ok' ? 'rgba(88,184,132,.32)' : 'rgba(224,90,71,.32)'}`,
              color: banner.type === 'ok' ? 'var(--adm-green)' : 'var(--adm-red)',
            }}
          >
            {banner.text}
          </div>
        )}

        {/* Group 1: Profile information */}
        <form onSubmit={updateProfile} noValidate className="rounded-xl p-6" style={S.card}>
          <h2 className="text-base font-medium mb-6" style={S.textPrimary}>Profile information</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="adm-name" className="block text-sm font-medium mb-1" style={S.textMuted}>
                Full name
              </label>
              <input
                id="adm-name"
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); clearError('name'); }}
                style={inputStyle(!!fieldErrors.name)}
                aria-invalid={!!fieldErrors.name}
                placeholder="Your full name"
              />
              {fieldErrors.name && (
                <p className="mt-1.5 text-sm" style={{ color: 'var(--adm-red)' }}>{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="adm-email" className="block text-sm font-medium mb-1" style={S.textMuted}>
                Email address
              </label>
              <input
                id="adm-email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); clearError('email'); }}
                style={inputStyle(!!fieldErrors.email)}
                aria-invalid={!!fieldErrors.email}
                placeholder="name@osta.gov.et"
              />
              {fieldErrors.email && (
                <p className="mt-1.5 text-sm" style={{ color: 'var(--adm-red)' }}>{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="adm-phone" className="block text-sm font-medium mb-1" style={S.textMuted}>
                Phone number (optional)
              </label>
              <input
                id="adm-phone"
                type="tel"
                value={phone}
                onChange={(e) => { setPhone(e.target.value); clearError('phone'); }}
                style={inputStyle(!!fieldErrors.phone)}
                aria-invalid={!!fieldErrors.phone}
                placeholder="+251 9XX XXX XXX"
              />
              {fieldErrors.phone && (
                <p className="mt-1.5 text-sm" style={{ color: 'var(--adm-red)' }}>{fieldErrors.phone}</p>
              )}
            </div>

            <div>
              <label htmlFor="adm-role" className="block text-sm font-medium mb-1" style={S.textMuted}>
                Role
              </label>
              <input id="adm-role" type="text" value={user?.role || ''} disabled style={S.inputDisabled} />
            </div>
          </div>

          <div className="mt-6">
            <button
              type="submit"
              disabled={profileSaving}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground text-base font-medium transition-[background-color,transform] active:scale-[0.98] disabled:opacity-60"
            >
              {profileSaving && (
                <span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" aria-hidden="true" />
              )}
              {profileSaving ? 'Saving…' : 'Save profile'}
            </button>
          </div>
        </form>

        {/* Group 2: Security / password */}
        <form onSubmit={changePassword} noValidate className="rounded-xl p-6" style={S.card}>
          <h2 className="text-base font-medium mb-6" style={S.textPrimary}>Change password</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label htmlFor="adm-cur-pw" className="block text-sm font-medium mb-1" style={S.textMuted}>
                Current password
              </label>
              <input
                id="adm-cur-pw"
                type="password"
                value={currentPassword}
                onChange={(e) => { setCurrentPassword(e.target.value); clearError('currentPassword'); }}
                style={inputStyle(!!fieldErrors.currentPassword)}
                aria-invalid={!!fieldErrors.currentPassword}
                placeholder="Enter current password"
              />
              {fieldErrors.currentPassword && (
                <p className="mt-1.5 text-sm" style={{ color: 'var(--adm-red)' }}>{fieldErrors.currentPassword}</p>
              )}
            </div>

            <div>
              <label htmlFor="adm-new-pw" className="block text-sm font-medium mb-1" style={S.textMuted}>
                New password
              </label>
              <input
                id="adm-new-pw"
                type="password"
                value={newPassword}
                onChange={(e) => { setNewPassword(e.target.value); clearError('newPassword'); }}
                style={inputStyle(!!fieldErrors.newPassword)}
                aria-invalid={!!fieldErrors.newPassword}
                placeholder="At least 8 characters"
              />
              {fieldErrors.newPassword && (
                <p className="mt-1.5 text-sm" style={{ color: 'var(--adm-red)' }}>{fieldErrors.newPassword}</p>
              )}
            </div>

            <div>
              <label htmlFor="adm-confirm-pw" className="block text-sm font-medium mb-1" style={S.textMuted}>
                Confirm new password
              </label>
              <input
                id="adm-confirm-pw"
                type="password"
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); clearError('confirmPassword'); }}
                style={inputStyle(!!fieldErrors.confirmPassword)}
                aria-invalid={!!fieldErrors.confirmPassword}
                placeholder="Re-enter new password"
              />
              {fieldErrors.confirmPassword && (
                <p className="mt-1.5 text-sm" style={{ color: 'var(--adm-red)' }}>{fieldErrors.confirmPassword}</p>
              )}
            </div>
          </div>

          <div className="mt-6">
            <button
              type="submit"
              disabled={passwordSaving}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground text-base font-medium transition-[background-color,transform] active:scale-[0.98] disabled:opacity-60"
            >
              {passwordSaving && (
                <span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" aria-hidden="true" />
              )}
              {passwordSaving ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
