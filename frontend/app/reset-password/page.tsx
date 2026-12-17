'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast, Toaster } from 'react-hot-toast';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const hasMinLen = newPassword.length >= 8;
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasLower = /[a-z]/.test(newPassword);
  const hasNumber = /\d/.test(newPassword);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
  const isStrong = hasMinLen && hasUpper && hasLower && hasNumber && hasSpecial;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error('Reset token is missing from the link.');
      return;
    }
    if (!isStrong) {
      toast.error('Please satisfy all password strength requirements.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const res = await fetch(`${API}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to reset password');

      setDone(true);
      toast.success('Password reset successfully.');
      setTimeout(() => router.push('/login'), 1500);
    } catch (err: any) {
      toast.error(err.message || 'Failed to reset password');
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-8 text-center">
        <h1 className="text-xl font-semibold text-foreground">Invalid Reset Link</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This password reset link is missing its security token. Request a new reset link from the login page.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Back to Login
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#58B884]/15 text-[#58B884]">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-xl font-semibold text-foreground">Password Updated</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your password has been reset. Redirecting you to the login page…
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Sign In Now
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-8">
      <h1 className="text-2xl font-semibold text-foreground">Set a New Password</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Enter a strong new password for your OSTA Internship Portal account.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label htmlFor="newPassword" className="mb-1.5 block text-sm font-medium text-foreground">
            New Password
          </label>
          <input
            id="newPassword"
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Create a strong password"
            className="min-h-[48px] w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
          />
        </div>

        <ul className="space-y-1 text-xs">
          <li className={hasMinLen ? 'text-[#58B884]' : 'text-muted-foreground'}>
            {hasMinLen ? '✓' : '•'} At least 8 characters
          </li>
          <li className={hasUpper ? 'text-[#58B884]' : 'text-muted-foreground'}>
            {hasUpper ? '✓' : '•'} One uppercase letter
          </li>
          <li className={hasLower ? 'text-[#58B884]' : 'text-muted-foreground'}>
            {hasLower ? '✓' : '•'} One lowercase letter
          </li>
          <li className={hasNumber ? 'text-[#58B884]' : 'text-muted-foreground'}>
            {hasNumber ? '✓' : '•'} One number
          </li>
          <li className={hasSpecial ? 'text-[#58B884]' : 'text-muted-foreground'}>
            {hasSpecial ? '✓' : '•'} One special character
          </li>
        </ul>

        <div>
          <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-foreground">
            Confirm New Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat your new password"
            className="min-h-[48px] w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[48px] w-full rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Resetting…' : 'Reset Password'}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="min-h-[calc(100vh-12rem)] bg-background px-4 py-14">
      <Toaster position="top-center" reverseOrder={false} />
      <Suspense fallback={<div className="mx-auto max-w-md text-center text-sm text-muted-foreground">Loading…</div>}>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}
