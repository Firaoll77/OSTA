'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';

type Status = 'verifying' | 'success' | 'error';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState<Status>(token ? 'verifying' : 'error');
  const [message, setMessage] = useState(
    token ? 'Verifying your email address…' : 'Missing verification token. Open the link from your email.'
  );
  const [resendEmail, setResendEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    const verify = async () => {
      try {
        const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');
        const res = await fetch(`${apiBase}/auth/verify-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Verification failed.');

        if (!cancelled) {
          if (json.user) {
            try {
              localStorage.setItem('user', JSON.stringify(json.user));
            } catch {}
          }
          setStatus('success');
          setMessage('Your email address has been verified.');
        }
      } catch (err: any) {
        if (!cancelled) {
          setStatus('error');
          setMessage(err.message || 'This verification link is invalid or has expired.');
        }
      }
    };

    verify();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resendEmail.trim()) return;
    setResending(true);
    setResendMsg(null);
    try {
      const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');
      const res = await fetch(`${apiBase}/auth/resend-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resendEmail.trim() }),
      });
      const json = await res.json();
      setResendMsg(json.message || 'Verification link sent if the account exists.');
    } catch {
      setResendMsg('Could not send right now. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <main className="min-h-[calc(100svh-4rem)] bg-background px-4 py-16 flex items-center justify-center">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 sm:p-8 text-center">
        {status === 'verifying' && (
          <div className="py-6 space-y-4">
            <div className="mx-auto h-10 w-10 rounded-full border-2 border-border border-t-primary animate-spin" />
            <h1 className="text-xl font-medium text-foreground">Verifying email</h1>
            <p className="text-sm text-muted-foreground">{message}</p>
          </div>
        )}

        {status === 'success' && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#58B884]/35 bg-[#58B884]/15 text-[#58B884]"
            >
              <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
            </motion.div>
            <h1 className="text-xl font-medium text-foreground">Email verified</h1>
            <p className="text-sm text-muted-foreground">{message}</p>
            <div className="pt-2">
              <Link
                href="/dashboard"
                className="inline-flex w-full min-h-[44px] items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-base font-medium text-primary-foreground transition-[background-color,transform] hover:bg-primary-hover active:scale-[0.98]"
              >
                Go to dashboard
              </Link>
            </div>
          </motion.div>
        )}

        {status === 'error' && (
          <div className="space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#E05A47]/35 bg-[#E05A47]/15 text-[#E05A47]">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-medium text-foreground">Verification failed</h1>
              <p className="mt-1.5 text-sm text-muted-foreground">{message}</p>
            </div>

            <form onSubmit={handleResend} className="space-y-3 text-left border-t border-border pt-5">
              <label htmlFor="resend-email" className="block text-sm font-medium text-foreground">
                Request a new link
              </label>
              <input
                id="resend-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={resendEmail}
                onChange={(e) => setResendEmail(e.target.value)}
                placeholder="name@university.edu.et"
                className="w-full min-h-[44px] rounded-lg border border-border bg-background px-3.5 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
              <button
                type="submit"
                disabled={resending}
                className="inline-flex w-full min-h-[44px] items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-base font-medium text-primary-foreground transition-[background-color,transform] hover:bg-primary-hover active:scale-[0.98] disabled:opacity-60"
              >
                {resending ? 'Sending…' : 'Send verification link'}
              </button>
              {resendMsg && <p className="text-xs text-muted-foreground">{resendMsg}</p>}
            </form>

            <Link
              href="/login"
              className="inline-block text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              Back to sign in
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-[calc(100svh-4rem)] bg-background px-4 py-16 flex items-center justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-border border-t-primary animate-spin" />
        </main>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
