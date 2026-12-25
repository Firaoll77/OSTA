"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { useUser, useToken } from "@/lib/hooks";
import { Application, User, Notification, Document } from "@/types";

type Section = "overview" | "application" | "letters" | "choose" | "notifications" | "settings";
type DocumentItem = Document;
type NotificationItem = Notification;

export default function StudentDashboardPage() {
  const { user: currentUser, isLoaded: userLoaded } = useUser();
  const { token, isLoaded: tokenLoaded } = useToken();

  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [notifCount, setNotifCount] = useState<number>(0);
  const [section, setSection] = useState<Section>("overview");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [profileLoaded, setProfileLoaded] = useState<boolean>(false);
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(false);

  const apiBase = useMemo(() => process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000", []);

  useEffect(() => {
    if (currentUser && !profileLoaded) {
      setProfileUser({
        ...currentUser,
        _id: currentUser._id || currentUser.id || '',
      });
    }
  }, [currentUser, profileLoaded]);

  useEffect(() => {
    if (!tokenLoaded) return;
    if (!token) {
      setProfileLoaded(true);
      return;
    }

    let cancelled = false;
    const syncMe = async () => {
      try {
        const res = await fetch(`${apiBase}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          if (!cancelled) window.location.href = '/login';
          return;
        }
        const json = await res.json();
        if (!cancelled && res.ok && json?.user) {
          const freshUser: User = {
            ...json.user,
            _id: json.user._id || json.user.id || '',
          };
          setProfileUser(freshUser);
          try {
            localStorage.setItem('user', JSON.stringify(freshUser));
          } catch {}
        }
      } catch {
        // Keep localStorage fallback if /auth/me fails transiently
      } finally {
        if (!cancelled) setProfileLoaded(true);
      }
    };

    syncMe();
    return () => {
      cancelled = true;
    };
  }, [apiBase, token, tokenLoaded]);

  // Simple client-side guard: require student role
  useEffect(() => {
    if (!tokenLoaded || !userLoaded) return;
    if (!token) { window.location.href = '/login'; return; }
    try {
      const u = profileUser || (() => {
        const uStr = localStorage.getItem('user');
        return uStr ? JSON.parse(uStr) : null;
      })();
      if (u && u.role && u.role !== 'student') {
        // Only redirect verified admin/osto roles to admin dashboard
        if (u.role === 'admin' || u.role === 'osto') {
          window.location.href = '/admin/review';
        } else {
          // Unknown role or corrupted data, logout and redirect to login
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
      }
    } catch {}
  }, [token, currentUser, profileUser, tokenLoaded, userLoaded]);

  useEffect(() => {
    const fetchApps = async () => {
      if (!token) { setLoading(false); setError("Not authenticated. Please login."); return; }
      try {
        setLoading(true);
        const res = await fetch(`${apiBase}/applications`, { headers: { Authorization: `Bearer ${token}` } });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load applications");
        setApps(json.applications || []);
        setError(null);
      } catch (e: any) {
        setError(e.message || "Failed to load applications");
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, [apiBase, token]);

  // notifications summary count
  useEffect(() => {
    const fetchUnread = async () => {
      if (!token) return;
      try {
        const res = await fetch(`${apiBase}/notifications?status=unread&limit=3`, { headers: { Authorization: `Bearer ${token}` } });
        const json = await res.json();
        if (res.ok) setNotifCount(json.unreadCount || 0);
      } catch {}
    };
    fetchUnread();
  }, [apiBase, token]);

  const latest = apps && apps[0];
  const isApproved = latest?.status === "approved";
  const hasApprovalLetter = latest?.approvalLetterPath || false;
  const isProfileIncomplete =
    profileLoaded &&
    !!profileUser &&
    (!profileUser.phone ||
      (!profileUser.universityName && !profileUser.universityCode && !profileUser.universityId));
  const isGoogleUser = profileUser?.authProvider === "google";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  const handleDownloadLetterCommon = async (appId?: string) => {
    if (!appId || !token) return;
    try {
      const res = await fetch(`${apiBase}/applications/${appId}/letter`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Failed to download letter');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `approval-${appId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      alert(e.message || 'Download failed');
    }
  };

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6">
        {/* Top bar */}
        <div className="rounded-xl border border-border bg-card px-4 sm:px-6 py-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden rounded-lg border border-border bg-background p-2.5 hover:bg-muted transition-colors"
              aria-label="Toggle menu"
            >
              <svg className="w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div>
              <h1 className="text-xl sm:text-2xl font-medium tracking-tight text-foreground">Student dashboard</h1>
              <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">
                {profileUser?.name ? `${profileUser.name} · Internship portal` : "Track your application and placement"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              className="relative rounded border border-border bg-background p-2.5 hover:bg-muted transition-colors" 
              aria-label="Notifications" 
              onClick={() => setSection("notifications")}
            >
              <i className="fi fi-rr-bell text-lg text-muted-foreground" />
              {notifCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-medium">{notifCount}</span>
              )}
            </button>
            <button 
              onClick={handleLogout} 
              className="rounded border border-border bg-background text-foreground px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
            >
              <span className="hidden sm:inline">Logout</span>
              <span className="sm:hidden"><i className="fi fi-rr-sign-out-alt text-sm" /></span>
            </button>
          </div>
      </div>

      {isProfileIncomplete && !bannerDismissed && (
        <div className="mb-8 rounded-lg border border-primary/40 bg-card p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                <i className="fi fi-rr-user-pen text-lg text-primary" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-base font-semibold text-foreground">
                  {isGoogleUser
                    ? "Finish setting up your Google-linked student profile"
                    : "Complete your student profile"}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {isGoogleUser
                    ? "You signed in with Google. Add your Ethiopian phone number, university, and student ID so your internship application pre-fills automatically."
                    : "Add your phone number and university details to keep your student profile up to date and pre-fill your internship application."}
                  {profileUser?.hasPassword === false &&
                    " You can also set an optional local password in Profile Settings."}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/dashboard/profile"
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover transition-colors"
                  >
                    <i className="fi fi-rr-user text-xs" />
                    Complete Profile
                  </Link>
                  <Link
                    href="/apply"
                    className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14 2v6h6M12 18v-6M9 15h6" />
                    </svg>
                    Start Application
                  </Link>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss profile recommendation banner"
              className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors flex-shrink-0"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Mobile menu — opens full screen on phones */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 h-full w-full bg-card overflow-y-auto"
            style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
          >
            <div className="p-5">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-foreground">Navigation</h3>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-lg hover:bg-muted transition-colors"
                >
                  <svg className="w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="h-1 bg-border rounded mb-6"></div>
              <nav className="space-y-2">
                <SidebarButton 
                  label="Dashboard" 
                  active={section==='overview'} 
                  onClick={() => { setSection('overview'); setIsMobileMenuOpen(false); }} 
                />
                <SidebarButton 
                  label="My Application" 
                  active={section==='application'} 
                  onClick={() => { setSection('application'); setIsMobileMenuOpen(false); }} 
                />
                <SidebarButton 
                  label="Approval Letter" 
                  active={section==='letters'} 
                  onClick={() => { setSection('letters'); setIsMobileMenuOpen(false); }} 
                  disabled={!isApproved} 
                />
                <SidebarButton 
                  label="Choose Internship Field" 
                  active={section==='choose'} 
                  onClick={() => { setSection('choose'); setIsMobileMenuOpen(false); }} 
                  disabled={!isApproved} 
                />
                <SidebarButton 
                  label="Notifications" 
                  active={section==='notifications'} 
                  onClick={() => { setSection('notifications'); setIsMobileMenuOpen(false); }} 
                />
                <SidebarButton 
                  label="Settings" 
                  active={section==='settings'} 
                  onClick={() => { setSection('settings'); setIsMobileMenuOpen(false); }} 
                />
              </nav>
            </div>
          </div>
        </div>
      )}

        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden md:block rounded border border-border bg-card p-6 h-max sticky top-[80px] shadow-sm">
            <div className="mb-6">
            <h3 className="text-base font-semibold text-foreground mb-3">Navigation</h3>
              <div className="h-1 bg-border rounded"></div>
            </div>
          <nav className="space-y-2 text-sm">
            <SidebarButton label="Dashboard (Home)" active={section==='overview'} onClick={() => setSection('overview')} />
            <SidebarButton label="My Application" active={section==='application'} onClick={() => setSection('application')} />
            <SidebarButton label="Approval Letter" active={section==='letters'} onClick={() => setSection('letters')} disabled={!isApproved || !hasApprovalLetter} />
            <SidebarButton label="Choose Internship Field" active={section==='choose'} onClick={() => setSection('choose')} disabled={!isApproved} />
            <SidebarButton label="Notifications" active={section==='notifications'} onClick={() => setSection('notifications')} />
            <SidebarButton label="Settings" active={section==='settings'} onClick={() => setSection('settings')} />
          </nav>
        </aside>

          {/* Main content area */}
          <section className="space-y-8 min-w-0">
          {section === 'overview' && <OverviewSection latest={latest || undefined} loading={loading} error={error} isApproved={isApproved} onDownload={() => handleDownloadLetterCommon(latest?._id)} apps={apps} />}
          {section === 'application' && <MyApplicationSection latest={latest || undefined} apiBase={apiBase} token={token} />}
          {section === 'letters' && <LettersSection latest={latest || undefined} apiBase={apiBase} token={token} />}
          {section === 'choose' && <ChooseFieldSection isApproved={isApproved} applicationId={latest?._id} />}
          {section === 'notifications' && <NotificationsSection apiBase={apiBase} token={token} />}
          {section === 'settings' && <SettingsSection user={profileUser ?? null} />}
          </section>
        </div>
      </div>
    </main>
  );
}

function SidebarButton({ label, active, onClick, disabled }: { label: string; active?: boolean; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full text-left rounded px-4 py-3 font-medium transition-colors ${
        active 
          ? 'bg-primary text-primary-foreground' 
          : disabled
          ? 'bg-muted text-muted-foreground cursor-not-allowed'
          : 'bg-card text-foreground hover:bg-background border border-border'
      }`}
    >
      {label}
    </button>
  );
}

function OverviewSection({ latest, loading, error, isApproved, onDownload, apps }: { latest?: Application; loading: boolean; error: string | null; isApproved: boolean; onDownload: () => void; apps: Application[] | null; }) {
  const hasApprovalLetter = latest?.approvalLetterPath || false;
  const completedSteps = !latest ? 1 : isApproved ? 3 : 2;
  const progressPct = Math.round((completedSteps / 3) * 100);

  return (
    <>
      {/* Zeigarnik progress header */}
      <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <div>
            <h2 className="text-lg font-medium text-foreground">
              {isApproved ? "Placement approved" : latest ? "Application in progress" : "Start your application"}
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {isApproved
                ? "Your internship application has been approved"
                : latest
                  ? "Waiting on review and approval decision"
                  : "Choose an internship field and upload your documents"}
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            {completedSteps} of 3 complete ({progressPct}%)
          </span>
        </div>

        <div className="h-1.5 w-full rounded-full bg-background overflow-hidden">
          <div
            className="h-full rounded-full transition-[width] duration-500 ease-out"
            style={{
              width: `${progressPct}%`,
              backgroundColor: isApproved ? '#58B884' : '#FD7B41',
            }}
          />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
          <span className="text-foreground font-medium">1. Account ready</span>
          <span className={latest ? "text-foreground font-medium text-center" : "text-muted-foreground text-center"}>
            2. Documents submitted
          </span>
          <span className={isApproved ? "text-[#58B884] font-medium text-right" : "text-muted-foreground text-right"}>
            3. Approved
          </span>
        </div>
      </div>

      {/* Application Status */}
      <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 className="text-lg font-medium text-foreground">Application status</h2>
          {isApproved && hasApprovalLetter ? (
            <button onClick={onDownload} className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 font-medium hover:bg-primary-hover transition-colors text-sm">
              Download approval letter
            </button>
          ) : !latest && !loading ? (
            <Link href="/apply" className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 font-medium hover:bg-primary-hover transition-colors text-sm">
              Apply now
            </Link>
          ) : null}
        </div>
        <div className="mobile-peek-row grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <StatusPill label="Pending review" active={latest?.status === "submitted" || latest?.status === "under_review"} dotColor="bg-[#EDBF9B]" />
          <StatusPill label="Approved" active={latest?.status === "approved"} dotColor="bg-[#58B884]" />
          <StatusPill label="Rejected" active={latest?.status === "rejected"} dotColor="bg-[#E05A47]" />
        </div>
        {latest && (
          <div className="mt-4 p-4 bg-background rounded-lg border border-border">
            <div className="text-sm text-foreground">Current status: <span className="font-medium capitalize">{latest.status.replace(/_/g, ' ')}</span></div>
            {latest.comments && latest.comments.length > 0 && (
              <div className="mt-3 p-3 bg-card rounded-lg border border-border">
                <div className="text-xs font-medium text-foreground mb-2">Reviewer messages</div>
                {latest.comments.map((comment: any, index: number) => (
                  <div key={index} className="mb-2 last:mb-0">
                    <div className="text-sm text-muted-foreground bg-background p-2.5 rounded">
                      "{comment.text}"
                    </div>
                    <div className="text-xs font-mono tabular-nums text-muted-foreground mt-1">
                      {new Date(comment.at).toLocaleDateString()} at {new Date(comment.at).toLocaleTimeString()}
                    </div>
                  </div>
                ))}
                {latest.status === 'requested_more_docs' && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <Link 
                      href={`/applications/${latest._id}/upload-docs`}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary-hover transition-colors text-sm font-medium"
                    >
                      Upload additional documents
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        {!latest && !loading && (
          <div className="mt-4 p-4 bg-background rounded-lg border border-border text-sm text-muted-foreground">
            No application submitted yet. Use <span className="text-foreground font-medium">Apply now</span> above to choose a field and upload your documents.
          </div>
        )}
        {loading && <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><div className="animate-spin h-4 w-4 rounded-full border-2 border-border border-t-foreground" />Loading…</div>}
        {error && <div className="mt-4 p-3 bg-[#E05A47]/10 rounded-lg border border-[#E05A47]/30 text-sm text-[#E05A47]">{error}</div>}
      </div>

      {/* Secondary Actions (quiet chrome — Von Restorff) */}
      <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-sm font-medium text-foreground mb-4">Quick actions</h2>
        <div className="flex flex-wrap gap-3">
          {latest && (
            <Link href="/apply" className="inline-flex items-center gap-2 rounded-lg border border-border bg-background text-foreground px-4 py-2 text-sm font-medium hover:bg-muted transition-colors">
              New application
            </Link>
          )}
          <Link href="/dashboard/profile" className="inline-flex items-center gap-2 rounded-lg border border-border bg-background text-foreground px-4 py-2 text-sm font-medium hover:bg-muted transition-colors">
            Edit profile
          </Link>
          {isApproved && !hasApprovalLetter && (
            <div className="inline-flex items-center gap-2 rounded-lg bg-background border border-border text-muted-foreground px-4 py-2 text-sm font-medium">
              Approval letter being prepared
            </div>
          )}
        </div>
      </div>

      <RecentNotifications apps={apps} />
    </>
  );
}

function MyApplicationSection({ latest, apiBase, token }: { latest?: Application; apiBase: string; token: string | null; }) {
  const [docs, setDocs] = useState<DocumentItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [docsError, setDocsError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    const loadDocs = async () => {
      if (!latest?._id || !token) return;
      try {
        setLoading(true);
        setDocsError(null);
        const res = await fetch(`${apiBase}/applications/${latest._id}/documents`, { headers: { Authorization: `Bearer ${token}` } });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load documents');
        setDocs(json.documents || []);
      } catch (e: any) {
        setDocsError(e.message || 'Could not load uploaded documents.');
      } finally {
        setLoading(false);
      }
    };
    loadDocs();
  }, [latest?._id, apiBase, token]);

  const downloadDoc = async (docId: string, filename: string) => {
    if (!token) return;
    try {
      setDownloadingId(docId);
      const res = await fetch(`${apiBase}/applications/documents/${docId}/download`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || 'document';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      setDocsError(e.message || 'Download failed');
    } finally {
      setDownloadingId(null);
    }
  };

  const copyId = async () => {
    if (!latest?._id) return;
    try {
      await navigator.clipboard.writeText(latest._id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return null;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const renderStatusIcon = (status: Application['status'], cls = 'w-4 h-4') => {
    switch (status) {
      case 'approved':
      case 'completed':
        return (
          <svg className={cls} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
        );
      case 'rejected':
        return (
          <svg className={cls} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
        );
      case 'requested_more_docs':
        return (
          <svg className={cls} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="m18.375 12.739-7.693 7.693a4.5 4.5 0 0 1-6.364-6.364l10.94-10.94A3 3 0 1 1 19.5 7.372L8.552 18.32m.009-.01-.01.01m5.699-9.941-7.81 7.81a1.5 1.5 0 0 0 2.112 2.13" />
          </svg>
        );
      case 'pending_letter_upload':
        return (
          <svg className={cls} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" />
          </svg>
        );
      case 'under_review':
        return (
          <svg className={cls} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
        );
      case 'draft':
        return (
          <svg className={cls} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z" />
          </svg>
        );
      default:
        return (
          <svg className={cls} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
          </svg>
        );
    }
  };

  const statusMeta = (status: Application['status']) => {
    switch (status) {
      case 'approved':
      case 'completed':
        return { label: status === 'completed' ? 'Completed' : 'Approved', color: 'text-[#58B884]', bg: 'bg-[#58B884]/15 border-[#58B884]/35' };
      case 'rejected':
        return { label: 'Rejected', color: 'text-[#ff5630]', bg: 'bg-[#ff5630]/15 border-[#ff5630]/35' };
      case 'requested_more_docs':
        return { label: 'More Docs Requested', color: 'text-primary', bg: 'bg-primary/15 border-primary/35' };
      case 'pending_letter_upload':
        return { label: 'Pending Letter Upload', color: 'text-peach', bg: 'bg-peach/15 border-peach/35' };
      case 'under_review':
        return { label: 'Under Review', color: 'text-peach', bg: 'bg-peach/15 border-peach/35' };
      case 'draft':
        return { label: 'Draft', color: 'text-muted-foreground', bg: 'bg-muted border-border' };
      default:
        return { label: 'Submitted', color: 'text-peach', bg: 'bg-peach/15 border-peach/35' };
    }
  };

  const meta = latest ? statusMeta(latest.status) : null;

  const steps = latest ? [
    {
      label: 'Submitted',
      done: latest.status !== 'draft',
      active: latest.status === 'submitted',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
        </svg>
      ),
    },
    {
      label: 'Under Review',
      done: ['approved', 'rejected', 'completed', 'pending_letter_upload'].includes(latest.status),
      active: latest.status === 'under_review' || latest.status === 'requested_more_docs',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
        </svg>
      ),
    },
    {
      label: latest.status === 'rejected' ? 'Rejected' : 'Approved',
      done: ['approved', 'completed'].includes(latest.status),
      active: ['approved', 'completed', 'rejected', 'pending_letter_upload'].includes(latest.status),
      icon: latest.status === 'rejected' ? (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
      ) : (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
      ),
      rejected: latest.status === 'rejected',
    },
  ] : [];

  return (
    <div className="space-y-6 min-w-0">
      {/* Header Card */}
      <div className="rounded-lg border border-border bg-card p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center flex-shrink-0 text-primary">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
              </svg>
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-semibold text-foreground">My Application</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                {latest ? 'Track your submission details, review progress, and documents' : 'Submit your internship application to get started'}
              </p>
            </div>
          </div>
          {latest && meta && (
            <span className={`inline-flex items-center gap-1.5 self-start sm:self-center rounded-full border px-3 py-1.5 text-xs font-semibold flex-shrink-0 ${meta.bg} ${meta.color}`}>
              {renderStatusIcon(latest.status, 'w-3.5 h-3.5')}
              {meta.label}
            </span>
          )}
        </div>
      </div>

      {/* Empty State */}
      {!latest && (
        <div className="rounded-lg border border-border bg-card p-6 sm:p-10 text-center shadow-sm">
          <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-muted border border-border flex items-center justify-center text-primary">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">No application submitted yet</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
            Start your internship application by filling in your university details and uploading the required documents.
          </p>
          <Link
            href="/apply"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:bg-primary-hover transition-colors w-full sm:w-auto"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 0 1-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 0 0 6.16-12.12A14.98 14.98 0 0 0 9.631 8.41m5.96 5.96a14.926 14.926 0 0 1-5.841 2.58m-.119-8.54a6 6 0 0 0-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 0 0-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 0 1-2.448-2.448 14.9 14.9 0 0 1 .06-.312m-2.24 2.39a4.493 4.493 0 0 0-1.757 4.306 4.493 4.493 0 0 0 4.306-1.758M16.5 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z" />
            </svg>
            Start Application
          </Link>
        </div>
      )}

      {latest && (
        <>
          {/* Progress Stepper */}
          <div className="rounded-lg border border-border bg-card p-4 sm:p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4 sm:mb-5">
              <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
              </svg>
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">Application Progress</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              {steps.map((step, idx) => {
                const isRejected = 'rejected' in step && step.rejected;
                const stateClasses = isRejected
                  ? 'border-[#ff5630]/40 bg-[#ff5630]/10 text-[#ff5630]'
                  : step.done
                    ? 'border-[#58B884]/40 bg-[#58B884]/10 text-[#58B884]'
                    : step.active
                      ? 'border-primary/40 bg-primary/10 text-primary'
                      : 'border-border bg-background text-muted-foreground';
                const iconBg = isRejected
                  ? 'bg-[#ff5630]/20 text-[#ff5630]'
                  : step.done
                    ? 'bg-[#58B884]/20 text-[#58B884]'
                    : step.active
                      ? 'bg-primary/20 text-primary'
                      : 'bg-muted text-muted-foreground';
                return (
                  <div key={step.label} className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${stateClasses}`}>
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${iconBg}`}>
                      {step.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] uppercase tracking-wider opacity-75">Step {idx + 1}</div>
                      <div className="text-sm font-semibold truncate">{step.label}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary Card */}
          <div className="rounded-lg border border-border bg-card p-4 sm:p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4 sm:mb-5">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
                </svg>
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">Application Summary</h3>
              </div>
              {latest.status === 'requested_more_docs' && (
                <Link
                  href={`/applications/${latest._id}/upload-docs`}
                  className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-3.5 py-1.5 text-xs font-medium hover:bg-primary-hover transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m18.375 12.739-7.693 7.693a4.5 4.5 0 0 1-6.364-6.364l10.94-10.94A3 3 0 1 1 19.5 7.372L8.552 18.32m.009-.01-.01.01m5.699-9.941-7.81 7.81a1.5 1.5 0 0 0 2.112 2.13" />
                  </svg>
                  Upload More Docs
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="rounded-lg border border-border bg-background p-4 min-w-0">
                <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 8.25h15m-16.5 7.5h15m-1.8-13.5-3.9 19.5m-2.1-19.5-3.9 19.5" />
                  </svg>
                  Application ID
                </div>
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <span className="text-sm font-mono text-foreground truncate">{latest._id}</span>
                  <button
                    onClick={copyId}
                    className="inline-flex items-center gap-1 rounded border border-border bg-card px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex-shrink-0"
                    title="Copy Application ID"
                  >
                    {copiedId ? (
                      <svg className="w-3.5 h-3.5 text-[#58B884]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                      </svg>
                    ) : (
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" />
                      </svg>
                    )}
                    {copiedId ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-background p-4 min-w-0">
                <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5" />
                  </svg>
                  Current Status
                </div>
                <div className={`text-sm font-semibold capitalize ${meta?.color || 'text-foreground'}`}>
                  {latest.status.replace(/_/g, ' ')}
                </div>
              </div>

              <div className="rounded-lg border border-border bg-background p-4 min-w-0">
                <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
                  </svg>
                  Submitted Date
                </div>
                <div className="text-sm font-medium text-foreground">
                  {latest.submittedAt ? new Date(latest.submittedAt).toLocaleString() : 'Not submitted yet'}
                </div>
              </div>

              <div className="rounded-lg border border-border bg-background p-4 min-w-0">
                <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                  Reviewed Date
                </div>
                <div className="text-sm font-medium text-foreground">
                  {latest.reviewedAt ? new Date(latest.reviewedAt).toLocaleString() : 'Pending review'}
                </div>
              </div>
            </div>
          </div>

          {/* Reviewer Messages */}
          {latest.comments && latest.comments.length > 0 && (
            <div className="rounded-lg border border-border bg-card p-4 sm:p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
                </svg>
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">Reviewer Messages</h3>
                <span className="ml-auto text-xs text-muted-foreground">{latest.comments.length}</span>
              </div>
              <div className="space-y-3">
                {latest.comments.map((comment: any, index: number) => (
                  <div key={index} className="rounded-lg border border-border bg-background p-4">
                    <p className="text-sm text-foreground leading-relaxed break-words">"{comment.text}"</p>
                    <div className="text-xs text-muted-foreground mt-2 flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                      </svg>
                      {new Date(comment.at).toLocaleDateString()} at {new Date(comment.at).toLocaleTimeString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Uploaded Documents */}
          <div className="rounded-lg border border-border bg-card p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" />
                </svg>
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">Uploaded Documents</h3>
                {docs && (
                  <span className="rounded-full bg-muted border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {docs.length}
                  </span>
                )}
              </div>
            </div>

            {docsError && (
              <div className="mb-4 rounded-lg border border-[#ff5630]/35 bg-[#ff5630]/10 px-4 py-3 text-sm text-[#ff5630] flex items-center gap-2">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                </svg>
                <span>{docsError}</span>
              </div>
            )}

            {loading && (
              <div className="flex items-center gap-2.5 py-6 justify-center text-sm text-muted-foreground">
                <div className="animate-spin h-4 w-4 rounded-full border-2 border-border border-t-primary" />
                Loading documents…
              </div>
            )}

            {!loading && !docsError && (!docs || docs.length === 0) && (
              <div className="rounded-lg border border-dashed border-border bg-background px-6 py-8 text-center">
                <svg className="w-8 h-8 text-muted-foreground mx-auto mb-2" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                </svg>
                <div className="text-sm font-medium text-foreground">No documents uploaded yet</div>
                <p className="text-xs text-muted-foreground mt-1">Documents attached to your application will appear here.</p>
              </div>
            )}

            {!loading && docs && docs.length > 0 && (
              <ul className="space-y-2.5">
                {docs.map((d) => {
                  const sizeLabel = formatSize(d.size);
                  return (
                    <li
                      key={d._id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-border bg-background hover:border-primary/40 px-4 py-3 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center flex-shrink-0 text-primary">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-sm text-foreground truncate">{d.filename}</div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground mt-0.5">
                            {d.mimeType && <span className="truncate max-w-[200px]">{d.mimeType}</span>}
                            {sizeLabel && <span>• {sizeLabel}</span>}
                            {d.uploadedAt && <span>• {new Date(d.uploadedAt).toLocaleDateString()}</span>}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => downloadDoc(d._id, d.filename)}
                        disabled={downloadingId === d._id}
                        className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-card px-3 py-2 sm:py-1.5 text-xs font-medium text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground transition-colors flex-shrink-0 w-full sm:w-auto disabled:opacity-60"
                      >
                        {downloadingId === d._id ? (
                          <div className="animate-spin h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent" />
                        ) : (
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                          </svg>
                        )}
                        {downloadingId === d._id ? 'Downloading…' : 'Download'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function LettersSection({ latest, apiBase, token }: { latest?: Application; apiBase: string; token: string | null; }) {
  if (!latest) return <div className="text-sm">No application found.</div>;
  const [downloading, setDownloading] = useState(false);

  const handleDownloadLetter = async () => {
    if (!latest?._id || !token) return;
    try {
      setDownloading(true);
      const res = await fetch(`${apiBase}/applications/${latest._id}/letter`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Failed to download letter');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `approval-${latest._id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      alert(e.message || 'Download failed');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Approval Letters</h2>
      {latest.status !== 'approved' && (
        <div className="text-sm">Pending approval. Letters will be available once approved.</div>
      )}
      {latest.status === 'approved' && (
        <div className="rounded-lg border border-border bg-card p-4 text-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-foreground font-medium">Latest approval letter</div>
            <button onClick={handleDownloadLetter} disabled={downloading} className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-sm font-medium hover:bg-primary-hover transition-colors disabled:opacity-60">
              <i className="fi fi-rr-download text-sm" />
              {downloading ? 'Preparing…' : 'Download'}
            </button>
          </div>
          <div className="text-xs text-muted-foreground">Previous letters (if any) are listed below:</div>
          <ul className="list-disc ml-5 text-xs text-muted-foreground">
            {(latest.pdfRecords || []).slice().reverse().map((r, idx) => (
              <li key={idx}>Issued: {r.issuedAt ? new Date(r.issuedAt).toLocaleString() : '—'} | Hash: {r.hash?.slice(0,8)}…</li>
            ))}
            {(!latest.pdfRecords || latest.pdfRecords.length === 0) && <li>No previous records.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

function ChooseFieldSection({ isApproved, applicationId }: { isApproved: boolean; applicationId?: string }) {
  const apiBase = useMemo(() => process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000', []);
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const [fields, setFields] = useState<Array<{ _id: string; name: string; description?: string; quota?: number; assignedCount?: number; startDate?: string }>>([]);
  const [fieldId, setFieldId] = useState<string>("");
  const [selectedField, setSelectedField] = useState<any>(null);
  const [currentSelection, setCurrentSelection] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadFields = async () => {
      if (!token) return;
      try {
        const res = await fetch(`${apiBase}/fields`, { headers: { Authorization: `Bearer ${token}` } });
        const json = await res.json();
        if (res.ok) setFields(json.fields || []);
      } catch {}
    };
    
    const loadCurrentSelection = async () => {
      if (!token || !applicationId) return;
      try {
        const res = await fetch(`${apiBase}/applications/${applicationId}`, { headers: { Authorization: `Bearer ${token}` } });
        const json = await res.json();
        if (res.ok && json.application?.selectedField) {
          setCurrentSelection(json.application.selectedField);
          setFieldId(json.application.selectedField._id);
        }
      } catch {}
    };
    
    loadFields();
    loadCurrentSelection();
  }, [apiBase, token, applicationId]);

  if (!isApproved) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <i className="fi fi-rr-lock text-3xl text-muted-foreground" />
        <h3 className="text-base font-semibold text-foreground mt-4 mb-1">Field Selection Locked</h3>
        <p className="text-sm text-muted-foreground">This feature will be available after your application is approved.</p>
      </div>
    );
  }

  const submit = async () => {
    if (!fieldId) {
      setError('Please select a field first');
      return;
    }
    if (!applicationId) {
      setError('No application found');
      return;
    }
    
    setError(null);
    setSuccess(null);
    
    try {
      setLoading(true);
      const body = { applicationId, fieldId };
      const res = await fetch(`${apiBase}/fields/choose`, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, 
        body: JSON.stringify(body) 
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to choose field');
      
      setSuccess(currentSelection ? 'Field selection updated successfully!' : 'Field selection submitted successfully!');
      setIsEditing(false);
      
      // Reload current selection
      const updatedRes = await fetch(`${apiBase}/applications/${applicationId}`, { headers: { Authorization: `Bearer ${token}` } });
      const updatedJson = await updatedRes.json();
      if (updatedRes.ok && updatedJson.application?.selectedField) {
        setCurrentSelection(updatedJson.application.selectedField);
      }
    } catch (e: any) {
      setError(e.message || 'Failed to choose field');
    } finally { 
      setLoading(false); 
    }
  };

  const selectedFieldData = fields.find(f => f._id === fieldId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            Choose Internship Field
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Select your preferred internship specialization
          </p>
        </div>
        {currentSelection && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            <i className="fi fi-rr-edit text-sm" />
            Edit Selection
          </button>
        )}
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="bg-[#58B884]/10 border border-[#58B884]/35 rounded-lg p-4 flex items-center gap-3">
          <i className="fi fi-rr-check-circle text-[#58B884] text-lg flex-shrink-0" />
          <p className="text-[#58B884] text-sm font-medium">{success}</p>
        </div>
      )}
      
      {error && (
        <div className="bg-[#ff5630]/10 border border-[#ff5630]/35 rounded-lg p-4 flex items-center gap-3">
          <i className="fi fi-rr-ban text-[#ff5630] text-lg flex-shrink-0" />
          <p className="text-[#ff5630] text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Current Selection Display */}
      {currentSelection && !isEditing && (
        <div className="bg-card border border-[#58B884]/40 rounded-xl p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#58B884]/15 border border-[#58B884]/35 rounded-full flex items-center justify-center flex-shrink-0">
                <i className="fi fi-rr-check text-[#58B884] text-sm" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">Selected Field</h3>
                <p className="text-sm text-[#58B884]">Your current internship field</p>
              </div>
            </div>
          </div>
          
          <div className="space-y-3">
            <h4 className="text-xl font-bold text-foreground">{currentSelection.name}</h4>
            {currentSelection.description && (
              <p className="text-muted-foreground">{currentSelection.description}</p>
            )}
            <div className="flex flex-wrap gap-4 text-sm">
              {currentSelection.startDate && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <i className="fi fi-rr-calendar text-primary text-sm" />
                  <span>Start: {new Date(currentSelection.startDate).toLocaleDateString()}</span>
                </div>
              )}
              {typeof currentSelection.quota === 'number' && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <i className="fi fi-rr-users text-primary text-sm" />
                  <span>Capacity: {currentSelection.assignedCount || 0}/{currentSelection.quota}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Field Selection Interface */}
      {(!currentSelection || isEditing) && (
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="space-y-6">
            {/* Field Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {fields.map(field => {
                const remaining = typeof field.quota === 'number' && typeof field.assignedCount === 'number' 
                  ? Math.max(0, field.quota - field.assignedCount) : undefined;
                const isSelected = fieldId === field._id;
                const isFull = remaining === 0;
                
                return (
                  <div
                    key={field._id}
                    onClick={() => !isFull && setFieldId(field._id)}
                    className={`relative p-4 rounded-xl border cursor-pointer transition-colors duration-150 ${
                      isSelected 
                        ? 'border-primary bg-primary/10' 
                        : isFull
                        ? 'border-border bg-background opacity-50 cursor-not-allowed'
                        : 'border-border bg-background hover:border-primary/50 hover:bg-muted/40'
                    }`}
                  >
                    {isFull && (
                      <div className="absolute top-3 right-3 bg-[#ff5630]/15 text-[#ff5630] border border-[#ff5630]/35 text-[11px] px-2 py-0.5 rounded-full font-medium">
                        FULL
                      </div>
                    )}
                    
                    <div className="space-y-3">
                      <h3 className={`font-semibold ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                        {field.name}
                      </h3>
                      
                      {field.description && (
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {field.description}
                        </p>
                      )}
                      
                      <div className="flex flex-wrap gap-2 text-xs">
                        {field.startDate && (
                          <span className="inline-flex items-center gap-1 bg-muted text-foreground px-2.5 py-1 rounded-full">
                            <i className="fi fi-rr-calendar text-primary text-[11px]" />
                            {new Date(field.startDate).toLocaleDateString()}
                          </span>
                        )}
                        {remaining !== undefined && (
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${
                            remaining > 0 
                              ? 'bg-[#58B884]/15 text-[#58B884]' 
                              : 'bg-[#ff5630]/15 text-[#ff5630]'
                          }`}>
                            <i className="fi fi-rr-users text-[11px]" />
                            {remaining}/{field.quota} left
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {isSelected && (
                      <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
                        <i className="fi fi-rr-check text-xs" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Selected Field Details */}
            {selectedFieldData && (
              <div className="bg-primary/10 border border-primary/35 rounded-lg p-4">
                <h4 className="font-semibold text-foreground mb-2">Selected: {selectedFieldData.name}</h4>
                {selectedFieldData.description && (
                  <p className="text-sm text-muted-foreground mb-3">{selectedFieldData.description}</p>
                )}
                <div className="flex flex-wrap gap-4 text-sm text-[#EDBF9B]">
                  {selectedFieldData.startDate && (
                    <span className="inline-flex items-center gap-1.5">
                      <i className="fi fi-rr-calendar text-primary text-xs" />
                      Start Date: {new Date(selectedFieldData.startDate).toLocaleDateString()}
                    </span>
                  )}
                  {typeof selectedFieldData.quota === 'number' && (
                    <span className="inline-flex items-center gap-1.5">
                      <i className="fi fi-rr-users text-primary text-xs" />
                      Available Spots: {Math.max(0, selectedFieldData.quota - (selectedFieldData.assignedCount || 0))}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground">
                {currentSelection ? 'Changes require admin approval' : 'Select a field to proceed'}
              </p>
              
              <div className="flex items-center gap-3">
                {isEditing && (
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setFieldId(currentSelection?._id || '');
                      setError(null);
                    }}
                    className="px-4 py-2 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-sm font-medium"
                  >
                    Cancel
                  </button>
                )}
                
                <button
                  onClick={submit}
                  disabled={loading || !fieldId}
                  className="inline-flex items-center gap-2 px-6 py-2 bg-primary hover:bg-primary-hover disabled:opacity-50 text-primary-foreground rounded-lg transition-colors text-sm font-semibold disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <i className={`fi ${currentSelection ? 'fi-rr-refresh' : 'fi-rr-check'} text-xs`} />
                      {currentSelection ? 'Update Selection' : 'Submit Selection'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function NotificationsSection({ apiBase, token }: { apiBase: string; token: string | null; }) {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await fetch(`${apiBase}/notifications?status=all&limit=20`, { headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load notifications');
      setItems(json.notifications || []);
    } catch (e: any) {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${apiBase}/notifications/${id}/read`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setItems(prev => prev.map(n => n._id === id ? { ...n, status: 'read' } : n));
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/15 border border-primary/35 flex items-center justify-center flex-shrink-0">
          <i className="fi fi-rr-bell text-primary text-lg" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-foreground">Notifications</h2>
          <p className="text-sm text-muted-foreground">Updates on your application and review status</p>
        </div>
      </div>
      {loading && (
        <div className="text-center py-8">
          <div className="w-7 h-7 border-2 border-border border-t-primary rounded-full animate-spin mx-auto" />
        </div>
      )}
      {!loading && items.length === 0 && (
        <div className="text-center py-12 bg-card rounded-xl border border-border">
          <i className="fi fi-rr-inbox text-3xl text-muted-foreground block mb-3" />
          <p className="text-muted-foreground text-sm">No notifications yet.</p>
        </div>
      )}
      {!loading && items.length > 0 && (
        <div className="space-y-3">
          {items.map(n => (
            <div key={n._id} className={`rounded-xl border px-5 py-4 transition-colors ${
              n.status === 'unread' 
                ? 'border-primary/40 bg-primary/5' 
                : 'bg-card border-border'
            }`}>
              <div className="flex items-start justify-between gap-4 mb-2">
                <div className="flex items-center gap-2">
                  {n.status === 'unread' && (
                    <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" aria-hidden="true" />
                  )}
                  <div className="font-semibold text-base text-foreground">{n.title}</div>
                </div>
                <div className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full flex-shrink-0">
                  {new Date(n.createdAt).toLocaleString()}
                </div>
              </div>
              <div className="text-sm text-muted-foreground mb-4">{n.message}</div>
              <div className="flex flex-wrap items-center gap-2.5">
                {n.action?.url && (
                  <Link href={n.action.url} className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                    {n.action.label || 'Open'} →
                  </Link>
                )}
                {n.status !== 'read' && (
                  <button 
                    onClick={() => markRead(n._id)} 
                    className="inline-flex items-center gap-1.5 border border-border bg-background hover:bg-muted text-foreground px-3.5 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    <i className="fi fi-rr-check text-xs" /> Mark as read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SettingsSection({ user }: { user: User | null }) {
  const [name, setName] = useState(user?.name || '');
  const [email] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [lang, setLang] = useState<string>(typeof window !== 'undefined' ? (localStorage.getItem('lang') || 'en') : 'en');
  
  // Track original values for diff view
  const [originalValues, setOriginalValues] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    lang: typeof window !== 'undefined' ? (localStorage.getItem('lang') || 'en') : 'en'
  });
  
  // Password change states
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showDiff, setShowDiff] = useState(false);
  const [profileImage, setProfileImage] = useState('/default-avatar.png');

  const apiBase = useMemo(() => process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000', []);
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  useEffect(() => { 
    setName(user?.name || ''); 
    setPhone(user?.phone || '');
    setOriginalValues({
      name: user?.name || '',
      phone: user?.phone || '',
      lang: typeof window !== 'undefined' ? (localStorage.getItem('lang') || 'en') : 'en'
    });
  }, [user?.name, user?.phone]);

  const save = () => {
    setShowDiff(true);
  };

  const confirmSave = () => {
    localStorage.setItem('lang', lang);
    setOriginalValues({ name, phone, lang });
    setShowDiff(false);
    alert('Preferences saved (profile updates require backend endpoint).');
  };

  const cancelSave = () => {
    setShowDiff(false);
  };

  const getChanges = () => {
    const changes: Array<{ field: string; old: string; new: string }> = [];
    if (originalValues.name !== name) {
      changes.push({ field: 'Name', old: originalValues.name || 'Not set', new: name });
    }
    if (originalValues.phone !== phone) {
      changes.push({ field: 'Phone', old: originalValues.phone || 'Not set', new: phone });
    }
    if (originalValues.lang !== lang) {
      const langNames: Record<string, string> = { en: 'English', am: 'አማርኛ', om: 'Afaan Oromoo' };
      changes.push({ field: 'Language', old: langNames[originalValues.lang] || originalValues.lang, new: langNames[lang] || lang });
    }
    return changes;
  };

  const handlePasswordChange = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('All password fields are required');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long');
      return;
    }

    if (!token) {
      setPasswordError('Authentication required. Please login again.');
      return;
    }

    setPasswordError(null);
    setPasswordSuccess(null);
    setPasswordLoading(true);

    try {
      const res = await fetch(`${apiBase}/auth/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || 'Failed to change password');
      }

      setPasswordSuccess('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPasswordForm(false);
      
      // Auto-hide success message after 3 seconds
      setTimeout(() => setPasswordSuccess(null), 3000);
    } catch (e: any) {
      setPasswordError(e.message || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  const resetPasswordForm = () => {
    setShowPasswordForm(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError(null);
    setPasswordSuccess(null);
  };

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="relative flex-shrink-0">
            <div className="w-20 h-20 rounded-xl border border-border bg-background overflow-hidden flex items-center justify-center">
              {profileImage && profileImage !== '/default-avatar.png' ? (
                <img
                  src={profileImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
              ) : (
                <span className="text-2xl font-semibold text-primary">
                  {(name || email || 'S').charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            {isEditing && (
              <label className="absolute -bottom-1.5 -right-1.5 bg-primary hover:bg-primary-hover text-primary-foreground p-1.5 rounded-full cursor-pointer transition-colors">
                <i className="fi fi-rr-pencil text-xs" />
                <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      if (event.target?.result) {
                        setProfileImage(event.target.result as string);
                      }
                    };
                    reader.readAsDataURL(file);
                  }
                }} />
              </label>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-semibold text-foreground truncate">
              {isEditing ? (
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-background border border-border rounded-lg px-3 py-1.5 text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                />
              ) : (
                name || 'Student Name'
              )}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5 truncate">{email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:ml-auto w-full sm:w-auto">
            {isEditing ? (
              <>
                <button
                  onClick={() => {
                    setIsSaving(true);
                    setTimeout(() => {
                      setIsEditing(false);
                      setIsSaving(false);
                    }, 1000);
                  }}
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary-hover text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                  <i className="fi fi-rr-check text-xs" />
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 border border-border bg-background rounded-lg text-foreground hover:bg-muted text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-primary-foreground rounded-lg text-sm font-medium transition-colors"
              >
                <i className="fi fi-rr-edit text-xs" />
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Personal Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information Card */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center gap-2.5">
              <i className="fi fi-rr-user text-primary text-base" />
              <h3 className="text-base font-semibold text-foreground">Personal Information</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">Full Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="block w-full px-3.5 py-2.5 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors text-sm"
                      placeholder="Your full name"
                    />
                  ) : (
                    <p className="text-foreground font-medium text-base">{name || 'Not provided'}</p>
                  )}
                </div>
                
                <div className="space-y-1">
                  <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">Email</label>
                  <div className="flex items-center gap-2">
                    <i className="fi fi-rr-envelope text-muted-foreground text-sm" />
                    <p className="text-foreground font-medium text-sm truncate">{email || 'Not provided'}</p>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">Phone Number</label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="block w-full px-3.5 py-2.5 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors text-sm"
                      placeholder="+251 9__ ___ ___"
                    />
                  ) : (
                    <div className="flex items-center gap-2">
                      <i className="fi fi-rr-phone-call text-muted-foreground text-sm" />
                      <p className="text-foreground font-medium text-sm">{phone || 'Not provided'}</p>
                    </div>
                  )}
                </div>
                
                <div className="space-y-1">
                  <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">Language</label>
                  {isEditing ? (
                    <select
                      value={lang}
                      onChange={(e) => setLang(e.target.value)}
                      className="block w-full px-3.5 py-2.5 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors text-sm"
                    >
                      <option value="en">English</option>
                      <option value="am">አማርኛ</option>
                      <option value="om">Afaan Oromoo</option>
                    </select>
                  ) : (
                    <div className="flex items-center gap-2">
                      <i className="fi fi-rr-globe text-muted-foreground text-sm" />
                      <p className="text-foreground font-medium text-sm">
                        {lang === 'en' ? 'English' : lang === 'am' ? 'አማርኛ' : 'Afaan Oromoo'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Account Security Card */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <i className="fi fi-rr-lock text-primary text-base" />
                <h3 className="text-base font-semibold text-foreground">Account Security</h3>
              </div>
              {!showPasswordForm && (
                <button
                  onClick={() => setShowPasswordForm(true)}
                  className="px-3.5 py-1.5 rounded-lg border border-border bg-background hover:bg-muted text-sm font-medium text-foreground transition-colors"
                >
                  Change Password
                </button>
              )}
            </div>
            <div className="p-6">
              {passwordError && (
                <div className="mb-4 p-3 bg-[#ff5630]/10 border border-[#ff5630]/35 text-[#ff5630] rounded-lg text-sm flex items-center gap-2">
                  <i className="fi fi-rr-ban flex-shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}
              {passwordSuccess && (
                <div className="mb-4 p-3 bg-[#58B884]/10 border border-[#58B884]/35 text-[#58B884] rounded-lg text-sm flex items-center gap-2">
                  <i className="fi fi-rr-check-circle flex-shrink-0" />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              {!showPasswordForm ? (
                <div className="text-sm text-muted-foreground space-y-2">
                  <p className="text-foreground font-medium">Password</p>
                  <p>Keep your account secure by using a strong password:</p>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>Use at least 8 characters</li>
                    <li>Include uppercase and lowercase letters</li>
                    <li>Add numbers and special characters</li>
                  </ul>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-foreground">Current password</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="block w-full min-h-[44px] px-3.5 py-2.5 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors text-base"
                      placeholder="Enter current password"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-foreground">New password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="block w-full min-h-[44px] px-3.5 py-2.5 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors text-base"
                      placeholder="At least 8 characters"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-foreground">Confirm new password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="block w-full min-h-[44px] px-3.5 py-2.5 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors text-base"
                      placeholder="Re-enter new password"
                    />
                    {confirmPassword && newPassword !== confirmPassword && (
                      <p className="text-sm text-[#E05A47]">Passwords do not match.</p>
                    )}
                  </div>

                  <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-border">
                    <button
                      type="button"
                      onClick={resetPasswordForm}
                      disabled={passwordLoading}
                      className="min-h-[44px] px-4 py-2 border border-border rounded-lg text-foreground bg-background hover:bg-muted transition-[background-color,transform] active:scale-[0.98] text-sm font-medium disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handlePasswordChange}
                      disabled={passwordLoading || !currentPassword || !newPassword || !confirmPassword || newPassword !== confirmPassword}
                      className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 bg-primary hover:bg-primary-hover text-primary-foreground rounded-lg transition-[background-color,transform] active:scale-[0.98] text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {passwordLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <i className="fi fi-rr-check text-xs" />
                          Update Password
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Preferences Card */}
          <div className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <i className="fi fi-rr-settings-sliders text-primary text-base" />
              <h3 className="text-base font-semibold text-foreground">Preferences</h3>
            </div>
            <label className="block">
              <div className="text-sm font-medium text-foreground mb-2">Language</div>
              <select 
                value={lang} 
                onChange={e=>setLang(e.target.value)} 
                className="w-full rounded-lg border border-border px-3.5 py-2.5 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-colors"
              >
                <option value="en">English</option>
                <option value="am">Amharic</option>
                <option value="om">Afaan Oromo</option>
              </select>
            </label>
          </div>
        </div>

        {/* Right Column - Account Status & Help */}
        <div className="space-y-6">
          {/* Account Status Card */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center gap-2.5">
              <i className="fi fi-rr-shield-check text-[#58B884] text-base" />
              <h3 className="text-base font-semibold text-foreground">Account Status</h3>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 h-9 w-9 rounded-full bg-[#58B884]/15 border border-[#58B884]/30 flex items-center justify-center">
                  <i className="fi fi-rr-check-circle text-[#58B884] text-sm" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-foreground">Email Verified</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">Your email address has been verified</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 h-9 w-9 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center">
                  <i className="fi fi-rr-lock text-primary text-sm" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-foreground">Two-Factor Authentication</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">Add an extra layer of security</p>
                  <button
                    type="button"
                    className="mt-2.5 inline-flex items-center justify-center min-h-[44px] px-4 rounded-lg border border-border bg-background hover:bg-muted text-sm font-medium text-foreground transition-[background-color,transform] active:scale-[0.98]"
                  >
                    Enable 2FA
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Help & Support Card */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="px-6 py-4 border-b border-border">
              <h3 className="text-base font-semibold text-foreground">Need Help?</h3>
            </div>
            <div className="p-4 space-y-3">
              <Link href="/faq" className="block p-3.5 bg-background rounded-lg border border-border hover:border-primary/40 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 h-9 w-9 rounded-lg bg-muted flex items-center justify-center">
                    <i className="fi fi-rr-interrogation text-primary text-sm" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">Help Center</h4>
                    <p className="mt-0.5 text-xs text-muted-foreground">Find answers to frequently asked questions</p>
                    <span className="mt-1.5 inline-flex items-center text-xs font-medium text-primary">
                      Visit Help Center →
                    </span>
                  </div>
                </div>
              </Link>
              
              <Link href="/contact" className="block p-3.5 bg-background rounded-lg border border-border hover:border-primary/40 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 h-9 w-9 rounded-lg bg-muted flex items-center justify-center">
                    <i className="fi fi-rr-envelope text-primary text-sm" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">Contact Support</h4>
                    <p className="mt-0.5 text-xs text-muted-foreground">Can't find what you're looking for? We're here to help.</p>
                    <span className="mt-1.5 inline-flex items-center text-xs font-medium text-primary">
                      Email Support →
                    </span>
                  </div>
                </div>
              </Link>
              
              <Link href="/announcements" className="block p-3.5 bg-background rounded-lg border border-border hover:border-primary/40 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 h-9 w-9 rounded-lg bg-muted flex items-center justify-center">
                    <i className="fi fi-rr-megaphone text-primary text-sm" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">Announcements</h4>
                    <p className="mt-0.5 text-xs text-muted-foreground">Latest intake updates and guides</p>
                    <span className="mt-1.5 inline-flex items-center text-xs font-medium text-primary">
                      View Announcements →
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      {/* Diff View Modal — bottom sheet on phones */}
      {showDiff && (
        <div className="fixed inset-0 bg-[#1B1D20]/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 mobile-sheet-backdrop">
          <div className="bg-card border border-border rounded-xl max-w-lg w-full p-6 mobile-sheet overflow-y-auto">
            <div className="flex justify-center pb-3 md:hidden" aria-hidden="true">
              <span className="h-1 w-10 rounded-full bg-border" />
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center">
                <i className="fi fi-rr-edit text-primary text-sm" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Review Changes</h3>
            </div>
            
            <div className="space-y-3 mb-6">
              {getChanges().map((change, idx) => (
                <div key={idx} className="rounded-lg border border-border p-3.5 bg-background">
                  <div className="text-xs font-medium text-muted-foreground mb-1.5">{change.field}</div>
                  <div className="space-y-1">
                    <div className="text-[#ff5630] font-medium line-through text-sm">{change.old}</div>
                    <div className="text-[#58B884] font-medium text-sm">{change.new}</div>
                  </div>
                </div>
              ))}
              {getChanges().length === 0 && (
                <div className="text-center text-muted-foreground text-sm py-4">
                  No changes to review
                </div>
              )}
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={cancelSave}
                className="flex-1 rounded-lg border border-border bg-background hover:bg-muted text-foreground px-4 py-2.5 text-sm font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmSave}
                disabled={getChanges().length === 0}
                className="flex-1 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirm Changes
              </button>
            </div>
          </div>
        </div>
      )}
      
      <div className="flex justify-end">
        <button 
          onClick={save} 
          className="inline-flex items-center gap-2 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground px-6 py-2.5 text-sm font-medium transition-colors"
        >
          <i className="fi fi-rr-disk text-sm" />
          Save Changes
        </button>
      </div>
    </div>
  );
}

function RecentNotifications({ apps }: { apps: Application[] | null }) {
  // Only show notifications if user has applications
  if (!apps || apps.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center">
            <i className="fi fi-rr-bell text-primary text-base" />
          </div>
          <h2 className="text-xl font-semibold text-foreground">Recent Updates</h2>
        </div>
        <div className="rounded-lg bg-background border border-border p-6 text-center">
          <i className="fi fi-rr-document text-2xl text-muted-foreground block mb-2" />
          <p className="text-muted-foreground text-sm">No updates yet. Submit your first application to see updates here!</p>
        </div>
      </div>
    );
  }

  // Generate notifications based on actual application status
  const notifications: Array<{
    iconClass: string;
    message: string;
    borderColor: string;
    iconBg: string;
    iconColor: string;
  }> = [];
  
  apps.forEach(app => {
    if (app.submittedAt) {
      notifications.push({
        iconClass: "fi-rr-check-circle",
        message: "Your application has been submitted successfully.",
        borderColor: "border-primary/35",
        iconBg: "bg-primary/15",
        iconColor: "text-primary"
      });
    }
    
    if (app.status === 'pending_letter_upload') {
      notifications.push({
        iconClass: "fi-rr-document",
        message: "Your application has been approved. Please upload the signed letter.",
        borderColor: "border-[#58B884]/35",
        iconBg: "bg-[#58B884]/15",
        iconColor: "text-[#58B884]"
      });
    }
    
    if (app.status === 'approved') {
      notifications.push({
        iconClass: "fi-rr-target",
        message: "Field selection will open upon approval.",
        borderColor: "border-[#EDBF9B]/35",
        iconBg: "bg-[#EDBF9B]/15",
        iconColor: "text-[#EDBF9B]"
      });
    }
  });

  // Remove duplicates
  const uniqueNotifications = notifications.filter((notif, index, self) => 
    index === self.findIndex(n => n.message === notif.message)
  );

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-9 h-9 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center">
          <i className="fi fi-rr-bell text-primary text-base" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">Recent Updates</h2>
      </div>
      <ul className="space-y-3">
        {uniqueNotifications.map((notif, index) => (
          <li key={index} className={`rounded-lg bg-background border ${notif.borderColor} p-4 flex items-center gap-3`}>
            <div className={`w-9 h-9 rounded-lg ${notif.iconBg} flex items-center justify-center flex-shrink-0`}>
              <i className={`fi ${notif.iconClass} ${notif.iconColor} text-sm`} />
            </div>
            <span className="text-foreground text-sm font-medium">{notif.message}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StatusPill({ label, active, dotColor }: { label: string; active?: boolean; dotColor: string }) {
  return (
    <div className={`rounded-lg px-4 py-3 border text-sm font-medium flex items-center gap-2 ${
      active
        ? "bg-muted border-border text-foreground"
        : "bg-card border-border text-muted-foreground"
    }`}>
      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${active ? dotColor : 'bg-muted-foreground/40'}`} aria-hidden="true" />
      {label}
    </div>
  );
}
