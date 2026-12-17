'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../../lib/api';
import { User } from '@/types';

const ETHIOPIAN_PHONE_REGEX = /^(\+251|0)[79]\d{8}$/;

const UNIVERSITY_OPTIONS = [
  'Adama University',
  'Addis Ababa University',
  'Addis Ababa Science and Technology University',
  'Adigrat University',
  'Aksum University',
  'Ambo University College',
  'Arba Minch University',
  'Asosa University',
  'Bahir Dar University',
  'Bule Hora University',
  'Debre Birhan University',
  'Debre Markos University',
  'Debre Tabor University',
  'Dilla University',
  'Dire Dawa University',
  'Gonder University',
  'Haramaya University',
  'Hawassa (Debub) University',
  'Jijiga University',
  'Jimma University',
  'Mada Walabu University',
  'Metu University',
  'Mizan Tepi University',
  'Semera University',
  'Wachamo University',
  'Welkite University',
  'Wolaita Sodo University',
  'Woldiya University',
  'Wollega University',
  'Wollo University',
] as const;

function resolveUniversitySelection(universityName?: string): { selected: string; other: string } {
  const trimmed = (universityName || '').trim();
  if (!trimmed) return { selected: '', other: '' };
  const matched = UNIVERSITY_OPTIONS.find(
    (opt) => opt.toLowerCase() === trimmed.toLowerCase()
  );
  if (matched) return { selected: matched, other: '' };
  return { selected: 'other', other: trimmed };
}

function getPasswordChecks(password: string) {
  return {
    minLength: password.length >= 8,
    hasUpperCase: /[A-Z]/.test(password),
    hasLowerCase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };
}

function validatePasswordStrength(password: string): string | null {
  const checks = getPasswordChecks(password);
  if (!checks.minLength) return 'Password must be at least 8 characters';
  if (!checks.hasUpperCase) return 'Password must contain at least one uppercase letter';
  if (!checks.hasLowerCase) return 'Password must contain at least one lowercase letter';
  if (!checks.hasNumber) return 'Password must contain at least one number';
  if (!checks.hasSpecialChar) return 'Password must contain at least one special character';
  return null;
}

export default function StudentProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [hydrating, setHydrating] = useState(true);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [studentId, setStudentId] = useState('');
  const [selectedUniversity, setSelectedUniversity] = useState('');
  const [universityOther, setUniversityOther] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  const dirtyProfileRef = useRef(false);
  const router = useRouter();

  const applyUserToForm = (userData: User) => {
    setName(userData.name || '');
    setEmail(userData.email || '');
    setPhone(userData.phone || '');
    setStudentId(userData.studentId || '');
    const resolvedUni = resolveUniversitySelection(userData.universityName);
    setSelectedUniversity(resolvedUni.selected);
    setUniversityOther(resolvedUni.other);
  };

  useEffect(() => {
    let cancelled = false;

    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) {
      router.push('/login');
      return;
    }

    let hasLocalStudent = false;
    try {
      const uStr = localStorage.getItem('user');
      if (uStr) {
        const parsed = JSON.parse(uStr);
        if (parsed?.role && parsed.role !== 'student') {
          router.push('/login');
          return;
        }
        const normalizedLocal: User = {
          ...parsed,
          _id: parsed._id || parsed.id || '',
        };
        setUser(normalizedLocal);
        applyUserToForm(normalizedLocal);
        hasLocalStudent = true;
      }
    } catch {
      // Fall through to /auth/me fetch
    }

    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/me');
        const rawUser = res.data?.user;
        if (!rawUser || rawUser.role !== 'student') {
          router.push('/login');
          return;
        }
        const freshUser: User = {
          ...rawUser,
          _id: rawUser._id || rawUser.id || '',
        };
        if (cancelled) return;
        localStorage.setItem('user', JSON.stringify(freshUser));
        setUser(freshUser);
        if (!dirtyProfileRef.current) {
          applyUserToForm(freshUser);
        }
      } catch (err: any) {
        if (cancelled) return;
        if (err?.response?.status === 401 || !hasLocalStudent) {
          router.push('/login');
        }
      } finally {
        if (!cancelled) setHydrating(false);
      }
    };

    fetchProfile();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedStudentId = studentId.trim();
    const resolvedUniversityName =
      selectedUniversity === 'other' ? universityOther.trim() : selectedUniversity;

    if (!trimmedName || !trimmedEmail) {
      setError('Name and email are required.');
      return;
    }

    if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (trimmedPhone && !ETHIOPIAN_PHONE_REGEX.test(trimmedPhone)) {
      setError('Please enter a valid Ethiopian phone number (e.g., +251912345678 or 0912345678).');
      return;
    }

    if (selectedUniversity === 'other' && !resolvedUniversityName) {
      setError('Please enter your university name.');
      return;
    }

    try {
      setLoading(true);

      const updateData = {
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        universityName: resolvedUniversityName,
        studentId: trimmedStudentId,
      };

      const res = await api.put('/auth/profile', updateData);
      const rawReturned = res.data?.user;
      const updatedUser: User = rawReturned
        ? { ...rawReturned, _id: rawReturned._id || rawReturned.id || '' }
        : { ...user!, ...updateData };

      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      dirtyProfileRef.current = false;
      applyUserToForm(updatedUser);

      setSuccess('Profile updated successfully.');
    } catch (e: any) {
      setError(e?.response?.data?.error || e.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const hasPassword = user?.hasPassword !== false;

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (hasPassword && !currentPassword) {
      setPasswordError('Current password is required.');
      return;
    }

    if (!newPassword) {
      setPasswordError('New password is required.');
      return;
    }

    const strengthError = validatePasswordStrength(newPassword);
    if (strengthError) {
      setPasswordError(strengthError);
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    try {
      setPasswordLoading(true);

      const payload = hasPassword
        ? { currentPassword, newPassword }
        : { newPassword };

      const res = await api.put('/auth/password', payload);
      const updatedUser: User = {
        ...user!,
        hasPassword: res.data?.hasPassword ?? true,
      };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);

      setPasswordSuccess(
        hasPassword
          ? 'Password changed successfully.'
          : 'Local password set successfully. You can now also sign in with email and password.'
      );
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (e: any) {
      setPasswordError(e?.response?.data?.error || e.message || 'Failed to update password');
    } finally {
      setPasswordLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  if (!user && hydrating) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <div className="animate-spin h-5 w-5 rounded-full border-2 border-border border-t-primary" />
          Loading profile...
        </div>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  const pwChecks = getPasswordChecks(newPassword);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6">
          {/* Sidebar */}
          <aside className="rounded-lg border border-border bg-card p-4 h-max sticky top-[80px]">
            <nav className="space-y-1 text-sm">
              <div className="pb-2 text-xs font-semibold uppercase text-muted-foreground">Student Menu</div>
              <Link href="/dashboard" className="block rounded px-2 py-1.5 text-foreground hover:bg-muted transition-colors">
                Dashboard
              </Link>
              <Link href="/apply" className="block rounded px-2 py-1.5 text-foreground hover:bg-muted transition-colors">
                Apply for Internship
              </Link>
              <Link href="/track" className="block rounded px-2 py-1.5 text-foreground hover:bg-muted transition-colors">
                Track Application
              </Link>

              <div className="pt-3 text-xs font-semibold uppercase text-muted-foreground">Settings</div>
              <Link href="/dashboard/profile" className="block rounded px-2 py-1.5 bg-muted text-foreground font-medium">
                Profile Settings
              </Link>
            </nav>
          </aside>

          {/* Main Content */}
          <div className="space-y-6">
            <div className="rounded-lg border border-border bg-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Profile Settings</h1>
                  <p className="text-sm text-muted-foreground mt-1">
                    Manage your student profile details and account security.
                  </p>
                </div>
                {user.authProvider === 'google' && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    Google Sign-In
                  </span>
                )}
              </div>

              {/* Profile Information */}
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-foreground mb-4">Profile Information</h2>
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        value={name}
                        onChange={(e) => {
                          dirtyProfileRef.current = true;
                          setName(e.target.value);
                        }}
                        className="w-full px-3 py-2 border border-border bg-background text-foreground placeholder:text-muted-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => {
                          dirtyProfileRef.current = true;
                          setEmail(e.target.value);
                        }}
                        className="w-full px-3 py-2 border border-border bg-background text-foreground placeholder:text-muted-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        value={phone}
                        onChange={(e) => {
                          dirtyProfileRef.current = true;
                          setPhone(e.target.value);
                        }}
                        className="w-full px-3 py-2 border border-border bg-background text-foreground placeholder:text-muted-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                        placeholder="+251912345678 or 0912345678"
                      />
                      <p className="mt-1 text-xs text-muted-foreground">
                        Format: +251912345678, 0912345678, +251712345678, or 0712345678
                      </p>
                    </div>

                    <div>
                      <label htmlFor="studentId" className="block text-sm font-medium text-foreground mb-1">
                        Student ID
                      </label>
                      <input
                        type="text"
                        id="studentId"
                        value={studentId}
                        onChange={(e) => {
                          dirtyProfileRef.current = true;
                          setStudentId(e.target.value);
                        }}
                        className="w-full px-3 py-2 border border-border bg-background text-foreground placeholder:text-muted-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                        placeholder="e.g. UGR/1234/15"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="university" className="block text-sm font-medium text-foreground mb-1">
                      University
                    </label>
                    <select
                      id="university"
                      value={selectedUniversity}
                      onChange={(e) => {
                        dirtyProfileRef.current = true;
                        setSelectedUniversity(e.target.value);
                        if (e.target.value !== 'other') {
                          setUniversityOther('');
                        }
                      }}
                      className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    >
                      <option value="">Select Your University</option>
                      {UNIVERSITY_OPTIONS.map((uni) => (
                        <option key={uni} value={uni}>
                          {uni}
                        </option>
                      ))}
                      <option value="other">Other (type below)</option>
                    </select>

                    {selectedUniversity === 'other' && (
                      <div className="mt-3">
                        <label htmlFor="universityOther" className="block text-sm font-medium text-foreground mb-1">
                          University Name (Other) *
                        </label>
                        <input
                          type="text"
                          id="universityOther"
                          value={universityOther}
                          onChange={(e) => {
                            dirtyProfileRef.current = true;
                            setUniversityOther(e.target.value);
                          }}
                          className="w-full px-3 py-2 border border-border bg-background text-foreground placeholder:text-muted-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                          placeholder="Enter your university name"
                        />
                      </div>
                    )}
                  </div>

                  {error && (
                    <div className="text-[#ff5630] text-sm bg-[#ff5630]/10 border border-[#ff5630]/30 rounded p-3">
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="text-[#58B884] text-sm bg-[#58B884]/10 border border-[#58B884]/30 rounded p-3">
                      {success}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50 transition-colors"
                  >
                    {loading ? 'Updating...' : 'Update Profile'}
                  </button>
                </form>
              </div>

              {/* Password Section */}
              <div className="mb-8 border-t border-border pt-8">
                <h2 className="text-lg font-semibold text-foreground mb-1">
                  {hasPassword ? 'Change Password' : 'Set Local Password (Optional)'}
                </h2>
                {!hasPassword && (
                  <p className="text-sm text-muted-foreground mb-4">
                    You signed in with Google. You can optionally set a local password if you also want to sign in with your email and password.
                  </p>
                )}

                <form onSubmit={handlePasswordSubmit} className="space-y-4 mt-4">
                  {hasPassword && (
                    <div>
                      <label htmlFor="currentPassword" className="block text-sm font-medium text-foreground mb-1">
                        Current Password *
                      </label>
                      <input
                        type="password"
                        id="currentPassword"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                        required
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="newPassword" className="block text-sm font-medium text-foreground mb-1">
                      New Password *
                    </label>
                    <input
                      type="password"
                      id="newPassword"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-border bg-background text-foreground placeholder:text-muted-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                      placeholder="Create a strong password"
                      required
                      minLength={8}
                    />
                    <div className="mt-2 text-xs text-muted-foreground space-y-1">
                      <p>Password must contain:</p>
                      <ul className="ml-4 space-y-0.5">
                        <li className={pwChecks.minLength ? 'text-[#58B884]' : 'text-muted-foreground'}>
                          {pwChecks.minLength ? '✓' : '○'} At least 8 characters
                        </li>
                        <li className={pwChecks.hasUpperCase ? 'text-[#58B884]' : 'text-muted-foreground'}>
                          {pwChecks.hasUpperCase ? '✓' : '○'} One uppercase letter
                        </li>
                        <li className={pwChecks.hasLowerCase ? 'text-[#58B884]' : 'text-muted-foreground'}>
                          {pwChecks.hasLowerCase ? '✓' : '○'} One lowercase letter
                        </li>
                        <li className={pwChecks.hasNumber ? 'text-[#58B884]' : 'text-muted-foreground'}>
                          {pwChecks.hasNumber ? '✓' : '○'} One number
                        </li>
                        <li className={pwChecks.hasSpecialChar ? 'text-[#58B884]' : 'text-muted-foreground'}>
                          {pwChecks.hasSpecialChar ? '✓' : '○'} One special character
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground mb-1">
                      Confirm New Password *
                    </label>
                    <input
                      type="password"
                      id="confirmPassword"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-border bg-background text-foreground placeholder:text-muted-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                      placeholder="Repeat your new password"
                      required
                    />
                  </div>

                  {passwordError && (
                    <div className="text-[#ff5630] text-sm bg-[#ff5630]/10 border border-[#ff5630]/30 rounded p-3">
                      {passwordError}
                    </div>
                  )}

                  {passwordSuccess && (
                    <div className="text-[#58B884] text-sm bg-[#58B884]/10 border border-[#58B884]/30 rounded p-3">
                      {passwordSuccess}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={passwordLoading}
                    className="px-4 py-2 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50 transition-colors"
                  >
                    {passwordLoading
                      ? hasPassword
                        ? 'Changing...'
                        : 'Setting Password...'
                      : hasPassword
                      ? 'Change Password'
                      : 'Set Local Password'}
                  </button>
                </form>
              </div>

              {/* Account Information */}
              <div className="border-t border-border pt-8">
                <h2 className="text-lg font-semibold text-foreground mb-4">Account Information</h2>
                <div className="bg-background border border-border rounded-lg p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-foreground">User ID:</span>
                    <span className="text-sm text-muted-foreground">{user.id || user._id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-foreground">Role:</span>
                    <span className="text-sm text-muted-foreground">Student</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-foreground">Sign-In Method:</span>
                    <span className="text-sm text-muted-foreground">
                      {user.authProvider === 'google' ? 'Google' : 'Email & Password'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-foreground">Local Password:</span>
                    <span className="text-sm text-muted-foreground">
                      {hasPassword ? 'Configured' : 'Not set (optional)'}
                    </span>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    onClick={logout}
                    className="px-4 py-2 bg-[#ff5630] text-white rounded-md hover:bg-[#e04825] focus:outline-none focus:ring-2 focus:ring-[#ff5630]/40 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
