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
        <div className="rounded border border-border bg-card px-4 sm:px-6 py-5 mb-8 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden rounded border border-border bg-background p-3 hover:bg-muted transition-colors"
              aria-label="Toggle menu"
            >
              <svg className="w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            
            <div className="w-10 h-10 rounded bg-muted flex items-center justify-center flex-shrink-0">
              <i className="fi fi-rr-graduation-cap text-xl text-muted-foreground" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-semibold text-foreground">Student Dashboard</div>
              <div className="text-sm text-muted-foreground hidden sm:block">{profileUser?.name ? `Welcome back, ${profileUser.name}!` : "Welcome to your dashboard"}</div>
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
                    <i className="fi fi-rr-file-add text-xs" />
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

      {/* Mobile menu overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setIsMobileMenuOpen(false)}></div>
          <div className="fixed top-0 left-0 h-full w-80 max-w-[85vw] bg-card shadow-xl transform transition-transform duration-300 ease-in-out">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-foreground">Navigation</h3>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="rounded p-2 hover:bg-muted transition-colors"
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
          <section className="space-y-8">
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
  return (
    <>
        <div className="rounded border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <i className="fi fi-rr-rocket-lunch text-xl text-primary" />
          <div>
            <div className="text-xl font-semibold text-foreground">{latest ? "Track Your Journey" : "Start Your Journey"}</div>
            <p className="text-muted-foreground mt-0.5 text-sm">{latest ? "Monitor your internship application progress" : "Begin your internship application today"}</p>
          </div>
        </div>
      </div>

      <div className="rounded border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <i className="fi fi-rr-chart-pie-alt text-xl text-primary" />
            <h2 className="text-xl font-semibold text-foreground">Application Status</h2>
          </div>
          {isApproved && hasApprovalLetter && (
            <button onClick={onDownload} className="inline-flex items-center gap-2 rounded bg-primary text-primary-foreground px-4 py-2 font-medium hover:bg-primary-hover transition-colors text-sm">
              <i className="fi fi-rr-download text-sm" />
              Download Letter
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <StatusPill label="Pending Review" active={latest?.status === "submitted" || latest?.status === "under_review"} dotColor="bg-yellow-500" />
          <StatusPill label="Approved" active={latest?.status === "approved"} dotColor="bg-green-500" />
          <StatusPill label="Rejected" active={latest?.status === "rejected"} dotColor="bg-red-500" />
        </div>
        {latest && (
          <div className="mt-4 p-3 bg-background rounded border border-border">
            <div className="text-sm text-foreground">Current status: <span className="font-semibold capitalize">{latest.status.replace('_', ' ')}</span></div>
            {latest.comments && latest.comments.length > 0 && (
              <div className="mt-3 p-3 bg-card rounded border border-border">
                <div className="text-sm font-semibold text-foreground mb-2">Admin Messages:</div>
                {latest.comments.map((comment: any, index: number) => (
                  <div key={index} className="mb-2 last:mb-0">
                    <div className="text-sm text-muted-foreground bg-background p-2 rounded">
                      "{comment.text}"
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {new Date(comment.at).toLocaleDateString()} at {new Date(comment.at).toLocaleTimeString()}
                    </div>
                  </div>
                ))}
                {latest.status === 'requested_more_docs' && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <Link 
                      href={`/applications/${latest._id}/upload-docs`}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary-hover transition-colors text-sm font-medium"
                    >
                      <i className="fi fi-rr-paperclip text-sm" />
                      Upload Additional Documents
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        {!latest && !loading && (
          <div className="mt-4 p-4 bg-background rounded border border-border text-center">
            <i className="fi fi-rr-target text-2xl text-muted-foreground mb-2 block" />
            <div className="text-sm text-foreground">Ready to start? <Link href="/apply" className="font-medium underline hover:text-primary">Apply now</Link></div>
          </div>
        )}
        {loading && <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><div className="animate-spin h-4 w-4 rounded-full border-2 border-border border-t-foreground" />Loading…</div>}
        {error && <div className="mt-4 p-3 bg-red-50 rounded border border-red-200 text-sm text-red-600">{error}</div>}
      </div>

      <div className="rounded border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <i className="fi fi-rr-bolt text-xl text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Quick Actions</h2>
        </div>
        <div className="flex flex-wrap gap-4">
          <Link href="/apply" className="inline-flex items-center gap-2 rounded bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary-hover transition-colors">
            <i className="fi fi-rr-file-add text-sm" /> Apply Now
          </Link>
          {isApproved && hasApprovalLetter && (
            <button onClick={onDownload} className="inline-flex items-center gap-2 rounded bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary-hover transition-colors">
              <i className="fi fi-rr-download text-sm" /> Download Letter
            </button>
          )}
          {isApproved && !hasApprovalLetter && (
            <div className="inline-flex items-center gap-2 rounded bg-border text-foreground px-6 py-3 font-medium">
              <i className="fi fi-rr-clock text-sm" /> Letter Being Prepared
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

  useEffect(() => {
    const loadDocs = async () => {
      if (!latest?._id || !token) return;
      try {
        setLoading(true);
        const res = await fetch(`${apiBase}/applications/${latest._id}/documents`, { headers: { Authorization: `Bearer ${token}` } });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load documents');
        setDocs(json.documents || []);
      } catch (e: any) {
        // ignore silently
      } finally {
        setLoading(false);
      }
    };
    loadDocs();
  }, [latest?._id, apiBase, token]);

  const downloadDoc = async (docId: string, filename: string) => {
    if (!token) return;
    try {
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
      alert(e.message || 'Download failed');
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">My Application</h2>
      {!latest && <div className="text-sm">No application found. <Link href="/apply" className="underline">Apply now</Link>.</div>}
      {latest && (
        <>
          <div className="rounded border p-3 text-sm">
            <div className="font-semibold mb-2">Summary</div>
            <ul className="space-y-1">
              <li>Application ID: {latest._id}</li>
              <li>Status: {latest.status}</li>
              <li>Submitted: {latest.submittedAt ? new Date(latest.submittedAt).toLocaleString() : '—'}</li>
              <li>Reviewed: {latest.reviewedAt ? new Date(latest.reviewedAt).toLocaleString() : '—'}</li>
            </ul>
          </div>
          <div className="rounded border p-3 text-sm">
            <div className="font-semibold mb-2">Uploaded Documents</div>
            {loading && <div>Loading documents…</div>}
            {!loading && (!docs || docs.length === 0) && <div>No documents uploaded.</div>}
            {!loading && docs && docs.length > 0 && (
              <ul className="space-y-2">
                {docs.map((d) => (
                  <li key={d._id} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-4 py-3">
                    <div className="truncate flex items-center gap-2">
                      <i className="fi fi-rr-file-pdf text-primary text-sm flex-shrink-0" />
                      <span className="font-medium text-sm text-foreground truncate">{d.filename}</span>
                      <span className="text-xs text-muted-foreground">{d.mimeType || ''}</span>
                    </div>
                    <button onClick={() => downloadDoc(d._id, d.filename)} className="rounded border border-border px-2 py-1 text-xs hover:bg-muted transition-colors flex-shrink-0">Download</button>
                  </li>
                ))}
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
        <div className="rounded border p-3 text-sm space-y-3">
          <div className="flex items-center justify-between">
            <div>Latest approval letter</div>
            <button onClick={handleDownloadLetter} disabled={downloading} className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-sm font-medium hover:bg-primary-hover transition-colors disabled:opacity-60">
              <i className="fi fi-rr-download text-sm" />
              {downloading ? 'Preparing…' : 'Download'}
            </button>
          </div>
          <div className="text-xs text-black/60 dark:text-white/60">Previous letters (if any) are listed below:</div>
          <ul className="list-disc ml-5 text-xs">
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
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 flex items-center gap-3">
          <i className="fi fi-rr-check-circle text-green-600 text-lg flex-shrink-0" />
          <p className="text-green-700 dark:text-green-300 text-sm font-medium">{success}</p>
        </div>
      )}
      
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-center gap-3">
          <i className="fi fi-rr-ban text-red-500 text-lg flex-shrink-0" />
          <p className="text-red-700 dark:text-red-300 text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Current Selection Display */}
      {currentSelection && !isEditing && (
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-200 dark:border-green-800 rounded-2xl p-6">
          <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                <i className="fi fi-rr-check text-white text-sm" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-green-800 dark:text-green-200">Selected Field</h3>
                <p className="text-sm text-green-600 dark:text-green-400">Your current internship field</p>
              </div>
            </div>
          </div>
          
          <div className="space-y-3">
            <h4 className="text-xl font-bold text-foreground dark:text-gray-200">{currentSelection.name}</h4>
            {currentSelection.description && (
              <p className="text-muted-foreground">{currentSelection.description}</p>
            )}
            <div className="flex flex-wrap gap-4 text-sm">
              {currentSelection.startDate && (
                <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
                  <i className="fi fi-rr-calendar text-sm" />
                  <span>Start: {new Date(currentSelection.startDate).toLocaleDateString()}</span>
                </div>
              )}
              {typeof currentSelection.quota === 'number' && (
                <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
                  <i className="fi fi-rr-users text-sm" />
                  <span>Capacity: {currentSelection.assignedCount || 0}/{currentSelection.quota}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Field Selection Interface */}
      {(!currentSelection || isEditing) && (
        <div className="bg-card bg-card rounded-2xl border border-border p-6 shadow-lg">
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
                    className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                      isSelected 
                        ? 'border-primary bg-primary/10 shadow-lg transform scale-105' 
                        : isFull
                        ? 'border-border bg-background bg-card opacity-50 cursor-not-allowed'
                        : 'border-border hover:border-primary/50 hover:shadow-md hover:bg-background dark:hover:bg-gray-700'
                    }`}
                  >
                    {isFull && (
                      <div className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                        FULL
                      </div>
                    )}
                    
                    <div className="space-y-3">
                      <h3 className={`font-semibold ${isSelected ? 'text-blue-700 dark:text-blue-300' : 'text-foreground dark:text-gray-200'}`}>
                        {field.name}
                      </h3>
                      
                      {field.description && (
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {field.description}
                        </p>
                      )}
                      
                      <div className="flex flex-wrap gap-2 text-xs">
                        {field.startDate && (
                          <span className="bg-primary/15 text-primary px-2 py-1 rounded-full">
                            📅 {new Date(field.startDate).toLocaleDateString()}
                          </span>
                        )}
                        {remaining !== undefined && (
                          <span className={`px-2 py-1 rounded-full ${
                            remaining > 0 
                              ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300' 
                              : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
                          }`}>
                            👥 {remaining}/{field.quota} left
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {isSelected && (
                      <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                        <span className="text-white text-sm">✓</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Selected Field Details */}
            {selectedFieldData && (
              <div className="bg-primary/10 border border-primary/30 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Selected: {selectedFieldData.name}</h4>
                {selectedFieldData.description && (
                  <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">{selectedFieldData.description}</p>
                )}
                <div className="flex flex-wrap gap-4 text-sm text-blue-600 dark:text-blue-400">
                  {selectedFieldData.startDate && (
                    <span>📅 Start Date: {new Date(selectedFieldData.startDate).toLocaleDateString()}</span>
                  )}
                  {typeof selectedFieldData.quota === 'number' && (
                    <span>👥 Available Spots: {Math.max(0, selectedFieldData.quota - (selectedFieldData.assignedCount || 0))}</span>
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
                    className="px-4 py-2 text-muted-foreground hover:text-foreground dark:hover:text-gray-200 transition-colors text-sm font-medium"
                  >
                    Cancel
                  </button>
                )}
                
                <button
                  onClick={submit}
                  disabled={loading || !fieldId}
                  className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-lg transition-all duration-200 text-sm font-semibold shadow-md hover:shadow-lg disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      {currentSelection ? '🔄 Update Selection' : '🎯 Submit Selection'}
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
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl shadow-lg">🔔</div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Notifications</h2>
      </div>
      {loading && <div className="text-center py-8"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div></div>}
      {!loading && items.length === 0 && (
        <div className="text-center py-12 bg-card backdrop-blur-xl rounded-3xl border border-white/20 shadow-2xl">
          <div className="text-4xl mb-4">📭</div>
          <p className="text-muted-foreground">No notifications yet.</p>
        </div>
      )}
      {!loading && items.length > 0 && (
        <div className="space-y-4">
          {items.map(n => (
            <div key={n._id} className={`rounded-3xl border px-6 py-5 hover:shadow-xl transition-all duration-300 transform hover:scale-102 ${
              n.status === 'unread' 
                ? 'border-blue-300 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 dark:border-blue-600 shadow-lg' 
                : 'bg-card border-white/20 dark:border-gray-600 shadow-lg backdrop-blur-xl'
            }`}>
              <div className="flex items-start justify-between mb-3">
                <div className="font-semibold text-lg">{n.title}</div>
                <div className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                  {new Date(n.createdAt).toLocaleString()}
                </div>
              </div>
              <div className="text-foreground mb-4">{n.message}</div>
              <div className="flex items-center gap-3">
                {n.action?.url && (
                  <Link href={n.action.url} className="inline-flex items-center gap-2 bg-primary hover:bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-medium transition-colors">
                    {n.action.label || 'Open'} →
                  </Link>
                )}
                {n.status !== 'read' && (
                  <button 
                    onClick={() => markRead(n._id)} 
                    className="inline-flex items-center gap-2 bg-border hover:bg-gray-300 bg-muted dark:hover:bg-gray-600 text-foreground px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                  >
                    ✓ Mark as read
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
    <div className="space-y-8 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Header */}
      <div className="relative">
        <div className="h-40 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-t-3xl shadow-lg"></div>
        <div className="px-8 pb-8 bg-gradient-to-br from-white/90 to-blue-50 dark:from-gray-800 dark:to-gray-900/80 backdrop-blur-sm rounded-b-3xl shadow-xl -mt-4 mx-4 border border-white/20">
          <div className="flex flex-col md:flex-row items-center md:items-end -mt-16 space-y-4 md:space-y-0 md:space-x-6">
            <div className="relative group">
              <div className="relative w-36 h-36 rounded-3xl border-4 border-white dark:border-gray-900 shadow-2xl overflow-hidden group-hover:shadow-xl transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-600 opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                <img 
                  src={profileImage} 
                  alt="Profile"
                  className="w-full h-full object-cover relative z-10"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = '/default-avatar.png';
                  }}
                />
              </div>
              {isEditing && (
                <label className="absolute -bottom-2 right-0 bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-2.5 rounded-full shadow-xl cursor-pointer hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 transform hover:scale-110 z-20">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                  </svg>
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
            <div className="text-center md:text-left">
              <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-pink-500 dark:from-indigo-400 dark:to-pink-400">
                {isEditing ? (
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-transparent border-b-2 border-blue-500 focus:outline-none focus:border-blue-700 dark:text-white"
                  />
                ) : (
                  name || 'Student Name'
                )}
              </h1>
              <p className="text-muted-foreground dark:text-gray-300 mt-1">{email}</p>
              <div className="mt-3">
                <span className="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-semibold bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md">
                  <span className="relative flex h-2 w-2 mr-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-300 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
                  </span>
                  Active Student Account
                </span>
              </div>
            </div>
            <div className="md:ml-auto flex space-x-2">
              {isEditing ? (
                <>
                  <button
                    onClick={() => {
                      setIsSaving(true);
                      // Simulate save action
                      setTimeout(() => {
                        setIsEditing(false);
                        setIsSaving(false);
                        // Here you would typically call an API to save the changes
                      }, 1000);
                    }}
                    disabled={isSaving}
                    className="flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                    {isSaving ? (
                      <svg className="animate-spin -mr-1 ml-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      <svg className="ml-2 -mr-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 border border-border rounded-lg text-foreground hover:bg-background dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  <svg className="w-4 h-4 mr-2 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Personal Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information Card */}
          <div className="bg-gradient-to-br from-white/80 to-blue-50/80 dark:from-gray-800/90 dark:to-gray-900/90 rounded-2xl shadow-xl overflow-hidden border border-white/30 dark:border-gray-700/50 backdrop-blur-sm">
            <div className="px-6 py-4 bg-gradient-to-r from-indigo-500 to-blue-600">
              <h3 className="text-lg font-semibold text-white flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Personal Information
              </h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Full Name</label>
                  {isEditing ? (
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2.5 border border-border dark:border-gray-600 rounded-xl bg-card/50 bg-muted/30 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200 shadow-sm"
                        placeholder="Your full name"
                      />
                    </div>
                  ) : (
                    <p className="text-foreground dark:text-gray-100 font-medium text-lg">{name || 'Not provided'}</p>
                  )}
                </div>
                
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Email</label>
                  <div className="flex items-center">
                    <svg className="h-5 w-5 text-muted-foreground mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <p className="text-foreground dark:text-gray-100 font-medium">{email || 'Not provided'}</p>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Phone Number</label>
                  {isEditing ? (
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </div>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2.5 border border-border dark:border-gray-600 rounded-xl bg-card/50 bg-muted/30 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200 shadow-sm"
                        placeholder="+251 9__ ___ ___"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <svg className="h-5 w-5 text-muted-foreground mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <p className="text-foreground dark:text-gray-100 font-medium">{phone || 'Not provided'}</p>
                    </div>
                  )}
                </div>
                
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Language</label>
                  {isEditing ? (
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                        </svg>
                      </div>
                      <select
                        value={lang}
                        onChange={(e) => setLang(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2.5 border border-border dark:border-gray-600 rounded-xl bg-card/50 bg-muted/30 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200 shadow-sm appearance-none"
                      >
                        <option value="en">English</option>
                        <option value="am">አማርኛ</option>
                        <option value="om">Afaan Oromoo</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <svg className="h-5 w-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <span className="text-2xl mr-2">
                        {lang === 'en' ? '🇬🇧' : lang === 'am' ? '🇪🇹' : '🌍'}
                      </span>
                      <p className="text-foreground dark:text-gray-100 font-medium">
                        {lang === 'en' ? 'English' : lang === 'am' ? 'አማርኛ' : 'Afaan Oromoo'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Password Change Card */}
          <div className="bg-gradient-to-br from-white/80 to-red-50/80 dark:from-gray-800/90 dark:to-red-900/20 rounded-2xl shadow-xl overflow-hidden border border-white/30 dark:border-red-900/30 backdrop-blur-sm">
            <div className="px-6 py-4 bg-gradient-to-r from-red-500 to-orange-500">
              <h3 className="text-lg font-semibold text-white flex items-center">
                <svg className="w-5 h-5 mr-2 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Account Security
              </h3>
            </div>
            <div className="p-6">
              {!showPasswordForm ? (
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-sm font-medium text-foreground">Password</h4>
                    <p className="text-sm text-muted-foreground">Last changed 2 months ago</p>
                  </div>
                  <button
                    onClick={() => setShowPasswordForm(true)}
                    className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 focus:outline-none"
                  >
                    Change Password
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-foreground">Change Password</h4>
                  {passwordError && (
                    <div className="p-3 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg text-sm">
                      {passwordError}
                    </div>
                  )}
                  {passwordSuccess && (
                    <div className="p-3 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg text-sm">
                      {passwordSuccess}
                    </div>
                  )}
                  <div className="space-y-5">
                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-foreground mb-1">Current Password</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg className="h-5 w-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        </div>
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="block w-full pl-10 pr-3 py-2.5 border border-border dark:border-gray-600 rounded-xl bg-card/50 bg-muted/30 focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-all duration-200 shadow-sm"
                          placeholder="Enter current password"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-foreground mb-1">New Password</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg className="h-5 w-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                          </svg>
                        </div>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="block w-full pl-10 pr-3 py-2.5 border border-border dark:border-gray-600 rounded-xl bg-card/50 bg-muted/30 focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-all duration-200 shadow-sm"
                          placeholder="Create a strong password"
                        />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">Must be at least 8 characters long</p>
                    </div>
                    
                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-foreground mb-1">Confirm New Password</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg className="h-5 w-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="block w-full pl-10 pr-3 py-2.5 border border-border dark:border-gray-600 rounded-xl bg-card/50 bg-muted/30 focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-all duration-200 shadow-sm"
                          placeholder="Confirm your new password"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-4 pt-4 border-t border-border">
                    <button
                      type="button"
                      onClick={resetPasswordForm}
                      className="px-5 py-2.5 border border-border rounded-xl text-foreground hover:bg-background/80 dark:hover:bg-gray-700/80 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200 font-medium shadow-sm"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handlePasswordChange}
                      disabled={!currentPassword || !newPassword || !confirmPassword || newPassword !== confirmPassword}
                      className="px-5 py-2.5 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-xl hover:from-red-600 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5 flex items-center justify-center"
                    >
                      <svg className="w-5 h-5 mr-2 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Update Password
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Account Status & Help */}
        <div className="space-y-6">
          {/* Account Status Card */}
          <div className="bg-gradient-to-br from-white/80 to-emerald-50/80 dark:from-gray-800/90 dark:to-emerald-900/20 rounded-2xl shadow-xl overflow-hidden border border-white/30 dark:border-emerald-900/30 backdrop-blur-sm">
            <div className="px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-500">
              <h3 className="text-lg font-semibold text-white flex items-center">
                <svg className="w-5 h-5 mr-2 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Account Status
              </h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-start">
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <svg className="h-6 w-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h4 className="text-sm font-medium text-foreground">Email Verified</h4>
                  <p className="text-sm text-muted-foreground">Your email address has been verified</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <svg className="h-6 w-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h4 className="text-sm font-medium text-foreground">Two-Factor Authentication</h4>
                  <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
                  <button className="mt-1 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                    Enable 2FA
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Help & Support Card */}
          <div className="bg-card bg-card rounded-2xl shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-border">
              <h3 className="text-lg font-medium text-foreground">Need Help?</h3>
            </div>
            <div className="p-6 space-y-6">
              <div className="group relative p-4 bg-gradient-to-r from-white to-gray-50 dark:from-gray-800/50 dark:to-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700/50 hover:shadow-md transition-all duration-300 cursor-pointer">
                <div className="flex items-start">
                  <div className="flex-shrink-0 h-12 w-12 rounded-xl bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-900/30 dark:to-indigo-900/30 flex items-center justify-center group-hover:from-purple-200 group-hover:to-indigo-200 dark:group-hover:from-purple-800/40 dark:group-hover:to-indigo-800/40 transition-all duration-300">
                    <svg className="h-6 w-6 text-purple-600 dark:text-purple-400 group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h4 className="text-sm font-semibold text-foreground dark:text-gray-200 group-hover:text-foreground dark:group-hover:text-white transition-colors duration-300">Help Center</h4>
                    <p className="mt-1 text-sm text-muted-foreground dark:text-gray-300 group-hover:text-foreground dark:group-hover:text-gray-200 transition-colors duration-300">Find answers to frequently asked questions</p>
                    <div className="mt-2 inline-flex items-center text-sm font-medium text-purple-600 dark:text-purple-400 group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors duration-300">
                      Visit Help Center
                      <svg className="ml-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="group relative p-4 bg-gradient-to-r from-white to-gray-50 dark:from-gray-800/50 dark:to-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700/50 hover:shadow-md transition-all duration-300 cursor-pointer">
                <div className="flex items-start">
                  <div className="flex-shrink-0 h-12 w-12 rounded-xl bg-gradient-to-br from-orange-100 to-pink-100 dark:from-orange-900/30 dark:to-pink-900/30 flex items-center justify-center group-hover:from-orange-200 group-hover:to-pink-200 dark:group-hover:from-orange-800/40 dark:group-hover:to-pink-800/40 transition-all duration-300">
                    <svg className="h-6 w-6 text-orange-600 dark:text-orange-400 group-hover:text-orange-700 dark:group-hover:text-orange-300 transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h4 className="text-sm font-semibold text-foreground dark:text-gray-200 group-hover:text-foreground dark:group-hover:text-white transition-colors duration-300">Contact Support</h4>
                    <p className="mt-1 text-sm text-muted-foreground dark:text-gray-300 group-hover:text-foreground dark:group-hover:text-gray-200 transition-colors duration-300">Can't find what you're looking for? We're here to help!</p>
                    <div className="mt-2 inline-flex items-center text-sm font-medium text-orange-600 dark:text-orange-400 group-hover:text-orange-700 dark:group-hover:text-orange-300 transition-colors duration-300">
                      Email Support
                      <svg className="ml-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="group relative p-4 bg-gradient-to-r from-white to-gray-50 dark:from-gray-800/50 dark:to-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700/50 hover:shadow-md transition-all duration-300 cursor-pointer">
                <div className="flex items-start">
                  <div className="flex-shrink-0 h-12 w-12 rounded-xl bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 flex items-center justify-center group-hover:from-blue-200 group-hover:to-cyan-200 dark:group-hover:from-blue-800/40 dark:group-hover:to-cyan-800/40 transition-all duration-300">
                    <svg className="h-6 w-6 text-blue-600 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h4 className="text-sm font-semibold text-foreground dark:text-gray-200 group-hover:text-foreground dark:group-hover:text-white transition-colors duration-300">Documentation</h4>
                    <p className="mt-1 text-sm text-muted-foreground dark:text-gray-300 group-hover:text-foreground dark:group-hover:text-gray-200 transition-colors duration-300">Browse our guides and tutorials</p>
                    <div className="mt-2 inline-flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-300">
                      View Documentation
                      <svg className="ml-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="rounded-3xl border border-white/20 bg-card backdrop-blur-xl p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-lg shadow-md">🎨</div>
          <h3 className="text-xl font-bold text-foreground dark:text-gray-200">Preferences</h3>
        </div>
        <label className="block">
          <div className="text-sm font-medium text-foreground mb-2">Language</div>
          <select 
            value={lang} 
            onChange={e=>setLang(e.target.value)} 
            className="w-full rounded-2xl border border-border dark:border-gray-600 px-4 py-3 bg-card/70 bg-muted/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
          >
            <option value="en">English</option>
            <option value="am">Amharic</option>
            <option value="om">Afaan Oromo</option>
          </select>
        </label>
      </div>
      
      <div className="rounded-3xl border border-white/20 bg-card backdrop-blur-xl p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center text-lg shadow-md">🔒</div>
            <h3 className="text-xl font-bold text-foreground dark:text-gray-200">Security</h3>
          </div>
          {!showPasswordForm && (
            <button 
              onClick={() => setShowPasswordForm(true)} 
              className="rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-6 py-3 font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              🔑 Change Password
            </button>
          )}
        </div>

        {/* Success Message */}
        {passwordSuccess && (
          <div className="mb-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-4 flex items-center gap-3">
            <div className="text-green-500 text-xl">✅</div>
            <p className="text-green-700 dark:text-green-300 font-medium">{passwordSuccess}</p>
          </div>
        )}

        {/* Error Message */}
        {passwordError && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 flex items-center gap-3">
            <div className="text-red-500 text-xl">❌</div>
            <p className="text-red-700 dark:text-red-300 font-medium">{passwordError}</p>
          </div>
        )}

        {/* Password Change Form */}
        {showPasswordForm && (
          <div className="space-y-6">
            <div className="space-y-4">
              <label className="block">
                <div className="text-sm font-medium text-foreground mb-2">Current Password</div>
                <input 
                  type="password"
                  value={currentPassword} 
                  onChange={e => setCurrentPassword(e.target.value)}
                  className="w-full rounded-2xl border border-border dark:border-gray-600 px-4 py-3 bg-card/70 bg-muted/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
                  placeholder="Enter your current password"
                />
              </label>
              
              <label className="block">
                <div className="text-sm font-medium text-foreground mb-2">New Password</div>
                <input 
                  type="password"
                  value={newPassword} 
                  onChange={e => setNewPassword(e.target.value)}
                  className="w-full rounded-2xl border border-border dark:border-gray-600 px-4 py-3 bg-card/70 bg-muted/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
                  placeholder="Enter new password (min 6 characters)"
                />
              </label>
              
              <label className="block">
                <div className="text-sm font-medium text-foreground mb-2">Confirm New Password</div>
                <input 
                  type="password"
                  value={confirmPassword} 
                  onChange={e => setConfirmPassword(e.target.value)}
                  className="w-full rounded-2xl border border-border dark:border-gray-600 px-4 py-3 bg-card/70 bg-muted/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
                  placeholder="Confirm your new password"
                />
              </label>
            </div>

            <div className="flex items-center gap-4 pt-4 border-t border-border dark:border-gray-600">
              <button 
                onClick={handlePasswordChange}
                disabled={passwordLoading || !currentPassword || !newPassword || !confirmPassword}
                className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white px-6 py-3 font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:cursor-not-allowed disabled:transform-none"
              >
                {passwordLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Changing...
                  </>
                ) : (
                  <>
                    🔄 Change Password
                  </>
                )}
              </button>
              
              <button 
                onClick={resetPasswordForm}
                disabled={passwordLoading}
                className="rounded-2xl bg-border hover:bg-gray-300 bg-muted dark:hover:bg-gray-600 text-foreground px-6 py-3 font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:cursor-not-allowed disabled:transform-none"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {!showPasswordForm && (
          <div className="text-sm text-muted-foreground">
            <p className="mb-2">🛡️ Keep your account secure by using a strong password</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li>Use at least 6 characters</li>
              <li>Include uppercase and lowercase letters</li>
              <li>Add numbers and special characters</li>
            </ul>
          </div>
        )}
      </div>
      
      {/* Diff View Modal */}
      {showDiff && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card bg-card rounded-2xl shadow-2xl max-w-lg w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-lg shadow-md">
                📝
              </div>
              <h3 className="text-xl font-bold text-foreground dark:text-gray-200">Review Changes</h3>
            </div>
            
            <div className="space-y-3 mb-6">
              {getChanges().map((change, idx) => (
                <div key={idx} className="rounded-xl border border-border p-4 bg-background dark:bg-gray-900/50">
                  <div className="text-sm font-medium text-muted-foreground mb-2">{change.field}</div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-red-600 dark:text-red-400 font-medium line-through text-sm">{change.old}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-green-600 dark:text-green-400 font-medium text-sm">{change.new}</span>
                    </div>
                  </div>
                </div>
              ))}
              {getChanges().length === 0 && (
                <div className="text-center text-muted-foreground py-4">
                  No changes to review
                </div>
              )}
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={cancelSave}
                className="flex-1 rounded-xl bg-border hover:bg-gray-300 bg-muted dark:hover:bg-gray-600 text-foreground px-4 py-3 font-semibold transition-all duration-200"
              >
                Cancel
              </button>
              <button
                onClick={confirmSave}
                disabled={getChanges().length === 0}
                className="flex-1 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-4 py-3 font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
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
          className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-8 py-4 text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
        >
          💾 Save Changes
        </button>
      </div>
    </div>
  );
}

function RecentNotifications({ apps }: { apps: Application[] | null }) {
  // Only show notifications if user has applications
  if (!apps || apps.length === 0) {
    return (
      <div className="rounded-3xl border border-white/20 bg-card backdrop-blur-xl p-8 shadow-2xl">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl shadow-lg">🔔</div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-gray-200 dark:to-gray-400 bg-clip-text text-transparent">Recent Updates</h2>
        </div>
        <div className="rounded-2xl bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-800/20 dark:to-slate-800/20 border border-border p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-2xl shadow-lg mx-auto mb-4">📝</div>
          <p className="text-muted-foreground font-medium">No updates yet. Submit your first application to see updates here!</p>
        </div>
      </div>
    );
  }

  // Generate notifications based on actual application status
  const notifications: Array<{
    icon: string;
    message: string;
    bgColor: string;
    borderColor: string;
    textColor: string;
    iconBg: string;
  }> = [];
  
  apps.forEach(app => {
    if (app.submittedAt) {
      notifications.push({
        icon: "✅",
        message: "Your application has been submitted successfully.",
        bgColor: "from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20",
        borderColor: "border-blue-200 dark:border-blue-700",
        textColor: "text-blue-800 dark:text-blue-200",
        iconBg: "from-green-400 to-emerald-500"
      });
    }
    
    if (app.status === 'pending_letter_upload') {
      notifications.push({
        icon: "📋",
        message: "Your application has been approved. Please upload the signed letter.",
        bgColor: "from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20",
        borderColor: "border-green-200 dark:border-green-700",
        textColor: "text-green-800 dark:text-green-200",
        iconBg: "from-green-400 to-emerald-500"
      });
    }
    
    if (app.status === 'approved') {
      notifications.push({
        icon: "🎯",
        message: "Field selection will open upon approval.",
        bgColor: "from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20",
        borderColor: "border-amber-200 dark:border-amber-700",
        textColor: "text-amber-800 dark:text-amber-200",
        iconBg: "from-yellow-400 to-orange-500"
      });
    }
  });

  // Remove duplicates
  const uniqueNotifications = notifications.filter((notif, index, self) => 
    index === self.findIndex(n => n.message === notif.message)
  );

  return (
    <div className="rounded-3xl border border-white/20 bg-card backdrop-blur-xl p-8 shadow-2xl">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl shadow-lg">🔔</div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-gray-200 dark:to-gray-400 bg-clip-text text-transparent">Recent Updates</h2>
      </div>
      <ul className="space-y-4">
        {uniqueNotifications.map((notif, index) => (
          <li key={index} className={`rounded-2xl bg-gradient-to-r ${notif.bgColor} border ${notif.borderColor} p-5 flex items-center gap-4 shadow-lg`}>
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${notif.iconBg} flex items-center justify-center text-lg shadow-md`}>{notif.icon}</div>
            <span className={`${notif.textColor} font-medium`}>{notif.message}</span>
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
      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${active ? dotColor : 'bg-gray-300'}`} aria-hidden="true" />
      {label}
    </div>
  );
}
