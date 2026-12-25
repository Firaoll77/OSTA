"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { useUser, useToken } from '@/lib/hooks';

interface Notification {
  _id: string;
  type: string;
  title: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  action?: { label: string; url: string };
  priority: 'low' | 'normal' | 'high';
  createdAt: string;
}

interface AdminLayoutProps {
  children: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

// ─── Nav data ────────────────────────────────────────────────────────────────
const NAV_GROUPS = [
  {
    label: null,
    items: [{ href: '/admin', label: 'Overview', icon: 'fi-rr-dashboard' }],
  },
  {
    label: 'Applications',
    items: [
      { href: '/admin/applications', label: 'All Applications',  icon: 'fi-rr-document' },
    ],
  },
  {
    label: 'Management',
    items: [
      { href: '/admin/fields',       label: 'Internship Fields', icon: 'fi-rr-briefcase' },
      { href: '/admin/universities', label: 'Universities',      icon: 'fi-rr-graduation-cap' },
      { href: '/admin/students',     label: 'Students',          icon: 'fi-rr-users' },
    ],
  },
  {
    label: 'Communication',
    items: [
      { href: '/admin/announcements', label: 'Announcements',     icon: 'fi-rr-megaphone' },
      { href: '/admin/messages',      label: 'Contact Messages',  icon: 'fi-rr-comment' },
    ],
  },
  {
    label: 'Settings',
    items: [
      { href: '/admin/settings/system',  label: 'System',  icon: 'fi-rr-settings' },
      { href: '/admin/settings/profile', label: 'Profile', icon: 'fi-rr-user' },
    ],
  },
];

export default function AdminLayout({ children, title, description, action }: AdminLayoutProps) {
  const { user, isLoaded: userLoaded } = useUser();
  const { token, isLoaded: tokenLoaded } = useToken();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    try {
      const saved = localStorage.getItem('adminSidebarCollapsed');
      if (saved === 'true') setIsSidebarCollapsed(true);
    } catch {}
  }, []);

  const toggleSidebar = useCallback(() => {
    setIsSidebarCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('adminSidebarCollapsed', String(next));
      } catch {}
      return next;
    });
  }, []);

  useEffect(() => {
    if (!userLoaded || !tokenLoaded) return;
    if (!token || !user) { router.push('/login'); return; }
    if (!['admin', 'osta'].includes(user.role)) { router.push('/login'); return; }
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [token, user, userLoaded, tokenLoaded, router]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showNotifications]);

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const r = await api.get('/notifications?status=unread&limit=10');
      setNotifications(r.data.notifications || []);
      setUnreadCount(r.data.unreadCount || 0);
    } catch {}
  }, [token]);

  const markAsRead = useCallback(async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, status: 'read' as const } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch {}
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await api.post('/notifications/mark-all-read');
      setNotifications(prev => prev.map(n => ({ ...n, status: 'read' as const })));
      setUnreadCount(0);
      setShowNotifications(false);
    } catch {}
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  }, []);

  const handleSearchSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/admin/applications?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  }, [searchTerm, router]);

  const notificationList = useMemo(() => {
    if (notifications.length === 0) {
      return (
        <div className="p-6 text-center" style={{ color: 'var(--adm-text-muted)', fontSize: 13 }}>
          No new notifications
        </div>
      );
    }
    return notifications.map(n => (
      <div
        key={n._id}
        onClick={() => {
          if (n.status === 'unread') markAsRead(n._id);
          if (n.action?.url) { router.push(n.action.url); setShowNotifications(false); }
        }}
        className="cursor-pointer px-4 py-3 border-b transition-colors hover:bg-white/[0.04]"
        style={{
          borderColor: 'var(--adm-border)',
          backgroundColor: n.status === 'unread' ? 'rgba(253,123,65,.06)' : 'transparent',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate" style={{ color: 'var(--adm-text)' }}>{n.title}</p>
            <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--adm-text-muted)' }}>{n.message}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--adm-text-dim)' }}>
              {new Date(n.createdAt).toLocaleString()}
            </p>
          </div>
          {n.status === 'unread' && (
            <span className="mt-1 w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: 'var(--adm-accent)' }} />
          )}
        </div>
      </div>
    ));
  }, [notifications, markAsRead, router]);

  const SidebarNav = ({ onLinkClick, collapsed = false }: { onLinkClick?: () => void; collapsed?: boolean }) => (
    <nav className="space-y-0.5" aria-label="Admin navigation">
      {NAV_GROUPS.map((group, gi) => (
        <div key={gi} className={gi > 0 ? (collapsed ? 'pt-3 mt-3 border-t' : 'pt-6') : ''} style={gi > 0 && collapsed ? { borderColor: 'var(--adm-border)' } : undefined}>
          {group.label && !collapsed && (
            <p
              className="px-3 pb-1.5 text-[11px] font-medium"
              style={{ color: '#9C9A96' }}
            >
              {group.label}
            </p>
          )}
          <div className="space-y-1">
            {group.items.map(item => {
              const isActive =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onLinkClick}
                  title={collapsed ? item.label : undefined}
                  aria-label={collapsed ? item.label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex items-center ${collapsed ? 'justify-center px-0' : 'gap-2.5 px-3'} min-h-[44px] rounded-lg text-sm font-medium transition-[background-color,color,transform] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FD7B41] ${
                    isActive
                      ? 'bg-[#262A2F] text-[#F0EFEE]'
                      : 'text-[#C0BEB9] hover:bg-white/[0.06] hover:text-[#F0EFEE]'
                  }`}
                  style={
                    isActive
                      ? { boxShadow: 'inset 0 0 0 1px rgba(240,239,238,0.10)' }
                      : undefined
                  }
                >
                  {isActive && (
                    <span
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full"
                      style={{ backgroundColor: 'var(--adm-accent)' }}
                      aria-hidden="true"
                    />
                  )}
                  <i
                    className={`fi ${item.icon} text-sm flex-shrink-0 w-4 text-center`}
                    style={{ color: isActive ? 'var(--adm-accent)' : '#9C9A96' }}
                    aria-hidden="true"
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="admin-shell" style={{ minHeight: '100vh' }}>

      {/* ── Top bar ─────────────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-30 flex items-center justify-between gap-4 px-5 py-3"
        style={{
          backgroundColor: 'var(--adm-surface)',
          borderBottom: '1px solid var(--adm-border)',
          height: 64,
        }}
      >
        {/* Left: mobile toggle + brand + search */}
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 flex-shrink-0 rounded-lg transition-[background-color,transform] active:scale-[0.98] hover:bg-white/[0.06]"
            style={{ color: 'var(--adm-text-muted)', borderRadius: 'var(--adm-radius)' }}
            aria-label="Toggle menu"
          >
            <i className="fi fi-rr-menu-burger text-lg" />
          </button>

          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isSidebarCollapsed}
            title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden md:inline-flex items-center justify-center w-11 h-11 rounded-lg transition-[background-color,color,transform] active:scale-[0.98] text-[#C0BEB9] hover:bg-white/[0.06] hover:text-[#F0EFEE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FD7B41] flex-shrink-0"
          >
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path strokeLinecap="round" d="M9 4v16" />
              {isSidebarCollapsed ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="m13 9 3 3-3 3" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="m15 9-3 3 3 3" />
              )}
            </svg>
          </button>

          <Link href="/admin" className="hidden md:flex items-center gap-2 flex-shrink-0">
            <span className="text-sm font-semibold" style={{ color: 'var(--adm-text)' }}>OSTA Admin</span>
          </Link>

          <form onSubmit={handleSearchSubmit} className="hidden lg:block flex-1 max-w-sm">
            <div className="relative">
              <i className="fi fi-rr-search absolute left-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none"
                 style={{ color: 'var(--adm-text-dim)' }} aria-hidden="true" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search applications"
                aria-label="Search applications"
                className="w-full h-11 pl-9 pr-3 text-base outline-none transition-colors focus-visible:ring-1 focus-visible:ring-[#FD7B41]"
                style={{
                  borderRadius: 'var(--adm-radius)',
                  border: '1px solid var(--adm-border)',
                  color: 'var(--adm-text)',
                  backgroundColor: 'var(--adm-bg)',
                }}
              />
            </div>
          </form>
        </div>

        {/* Right: notifications + user */}
        <div className="flex items-center gap-2">
          {/* Notification bell */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative inline-flex items-center justify-center w-11 h-11 rounded-lg transition-[background-color,transform] active:scale-[0.98] hover:bg-white/[0.06]"
              style={{ color: 'var(--adm-text-muted)', borderRadius: 'var(--adm-radius)' }}
              aria-label="Notifications"
            >
              <i className="fi fi-rr-bell text-lg" />
              {unreadCount > 0 && (
                <span
                  className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] flex items-center justify-center text-[11px] font-medium tabular-nums rounded-full px-1"
                  style={{ backgroundColor: 'var(--adm-text)', color: '#18191B' }}
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <>
                <div
                  className="fixed inset-0 z-40 bg-black/50 md:hidden"
                  onClick={() => setShowNotifications(false)}
                />
                <div
                  className="fixed inset-x-0 bottom-0 md:absolute md:inset-auto md:right-0 md:top-full md:mt-2 w-full md:w-80 rounded-t-2xl md:rounded-xl overflow-hidden z-50 mobile-sheet"
                  style={{
                    backgroundColor: 'var(--adm-surface)',
                    border: '1px solid var(--adm-border-strong)',
                    boxShadow: 'var(--adm-shadow-pop)',
                  }}
                >
                  <div className="flex justify-center pt-2.5 pb-1 md:hidden" aria-hidden="true">
                    <span className="h-1 w-10 rounded-full" style={{ backgroundColor: 'var(--adm-border-strong)' }} />
                  </div>
                  <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--adm-border)' }}>
                    <span className="text-sm font-medium" style={{ color: 'var(--adm-text)' }}>Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="inline-flex items-center justify-center min-h-[36px] px-3 rounded-lg border text-xs font-medium transition-[background-color,transform] active:scale-[0.98] hover:bg-white/[0.06]"
                        style={{ color: 'var(--adm-text)', borderColor: 'var(--adm-border)' }}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-[65svh] md:max-h-80 overflow-y-auto">{notificationList}</div>
                </div>
              </>
            )}
          </div>

          {/* User chip */}
          <div
            className="hidden sm:flex items-center gap-2 px-3 h-11 rounded-lg"
            style={{ backgroundColor: 'var(--adm-bg)', border: '1px solid var(--adm-border)' }}
          >
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0"
              style={{ backgroundColor: 'var(--adm-surface-2)', color: 'var(--adm-text)' }}
            >
              {user?.name?.charAt(0).toUpperCase() ?? 'A'}
            </div>
            <span className="text-sm font-medium" style={{ color: 'var(--adm-text)' }}>
              {user?.name ?? 'Admin'}
            </span>
          </div>

          {/* Logout */}
          <button
            onClick={logout}
            className="inline-flex items-center justify-center w-11 h-11 rounded-lg transition-[background-color,transform] active:scale-[0.98] hover:bg-white/[0.06]"
            style={{ color: 'var(--adm-text-muted)', borderRadius: 'var(--adm-radius)' }}
            aria-label="Logout"
            title="Logout"
          >
            <i className="fi fi-rr-sign-out-alt text-lg" />
          </button>
        </div>
      </header>

      {/* ── Body: sidebar + content ──────────────────────────────────────────── */}
      <div className="flex" style={{ minHeight: 'calc(100vh - 64px)' }}>

        {/* Desktop sidebar */}
        <aside
          className={`hidden md:flex flex-col flex-shrink-0 ${isSidebarCollapsed ? 'w-16 px-2' : 'w-60 px-3'} py-5 overflow-y-auto sticky`}
          style={{
            backgroundColor: '#16181B',
            borderRight: '1px solid var(--adm-border-strong)',
            top: 64,
            height: 'calc(100vh - 64px)',
          }}
        >
          <SidebarNav collapsed={isSidebarCollapsed} />
        </aside>

        {/* Mobile drawer — opens full screen on phones */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div
              className="fixed inset-0 h-full w-full overflow-y-auto py-5 px-4 flex flex-col"
              style={{
                backgroundColor: '#16181B',
                paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
              }}
            >
              <div className="flex items-center justify-between mb-6">
                <span className="text-base font-medium" style={{ color: 'var(--adm-text)' }}>OSTA Admin</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-lg hover:bg-white/[0.06]"
                  style={{ color: 'var(--adm-text-muted)' }}
                >
                  <i className="fi fi-rr-cross text-sm" />
                </button>
              </div>
              {/* Mobile search */}
              <form onSubmit={e => { handleSearchSubmit(e); setIsMobileMenuOpen(false); }} className="mb-5 px-1">
                <div className="relative">
                  <i className="fi fi-rr-search absolute left-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none"
                     style={{ color: 'var(--adm-text-muted)' }} />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Search"
                    className="w-full h-9 pl-8 pr-3 text-sm outline-none"
                    style={{
                      borderRadius: 'var(--adm-radius)',
                      border: '1px solid var(--adm-border)',
                      backgroundColor: 'var(--adm-bg)',
                      color: 'var(--adm-text)',
                    }}
                  />
                </div>
              </form>
              <SidebarNav onLinkClick={() => setIsMobileMenuOpen(false)} />
            </div>
          </div>
        )}

        {/* Main content */}
        <main className="flex-1 min-w-0 max-w-[1440px] p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Page header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-medium tracking-tight" style={{ color: 'var(--adm-text)' }}>
                {title}
              </h1>
              {description && (
                <p className="mt-1 text-base" style={{ color: 'var(--adm-text-muted)' }}>{description}</p>
              )}
            </div>
            {action && <div className="flex-shrink-0">{action}</div>}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
