"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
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

export default function AdminLayout({ children, title, description }: AdminLayoutProps) {
  const { user, isLoaded: userLoaded } = useUser();
  const { token, isLoaded: tokenLoaded } = useToken();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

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
        className="cursor-pointer px-4 py-3 border-b transition-colors"
        style={{
          borderColor: 'var(--adm-border)',
          backgroundColor: n.status === 'unread' ? 'rgba(253,123,65,.08)' : 'transparent',
        }}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(221,220,219,.06)')}
        onMouseLeave={e => (e.currentTarget.style.backgroundColor = n.status === 'unread' ? 'rgba(253,123,65,.08)' : 'transparent')}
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

  const SidebarNav = ({ onLinkClick }: { onLinkClick?: () => void }) => (
    <nav className="space-y-0.5">
      {NAV_GROUPS.map((group, gi) => (
        <div key={gi} className={gi > 0 ? 'pt-5' : ''}>
          {group.label && (
            <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-widest"
               style={{ color: 'var(--adm-text-muted)', letterSpacing: '0.08em' }}>
              {group.label}
            </p>
          )}
          {group.items.map(item => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onLinkClick}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{ color: 'var(--adm-text)', borderRadius: 'var(--adm-radius)' }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = 'rgba(253,123,65,.12)';
                e.currentTarget.style.color = 'var(--adm-accent)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = 'var(--adm-text)';
              }}
            >
              <i className={`fi ${item.icon} text-base flex-shrink-0`} style={{ width: 16, textAlign: 'center' }} />
              {item.label}
            </Link>
          ))}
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
            className="md:hidden flex-shrink-0 p-2 rounded-lg transition-colors"
            style={{ color: 'var(--adm-text-muted)', borderRadius: 'var(--adm-radius)' }}
            aria-label="Toggle menu"
          >
            <i className="fi fi-rr-menu-burger text-lg" />
          </button>

          <Link href="/admin" className="hidden md:flex items-center gap-2 flex-shrink-0">
            <span className="text-sm font-semibold" style={{ color: 'var(--adm-text)' }}>OSTA Admin</span>
          </Link>

          <form onSubmit={handleSearchSubmit} className="hidden lg:block flex-1 max-w-sm">
            <div className="relative">
              <i className="fi fi-rr-search absolute left-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none"
                 style={{ color: 'var(--adm-text-muted)' }} />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search applications…"
                className="w-full pl-9 pr-4 py-2 text-sm bg-transparent outline-none"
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
              className="relative p-2 rounded-lg transition-colors"
              style={{ color: 'var(--adm-text-muted)', borderRadius: 'var(--adm-radius)' }}
              aria-label="Notifications"
            >
              <i className="fi fi-rr-bell text-lg" />
              {unreadCount > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center text-xs font-semibold rounded-full px-1"
                  style={{ backgroundColor: 'var(--adm-accent)', color: '#202225' }}
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div
                className="absolute right-0 top-full mt-2 w-80 rounded-2xl overflow-hidden z-50"
                style={{
                  backgroundColor: 'var(--adm-surface)',
                  border: '1px solid var(--adm-border)',
                  boxShadow: 'var(--adm-shadow-pop)',
                }}
              >
                <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--adm-border)' }}>
                  <span className="text-sm font-semibold" style={{ color: 'var(--adm-text)' }}>Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs font-medium transition-colors"
                      style={{ color: 'var(--adm-accent)' }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">{notificationList}</div>
              </div>
            )}
          </div>

          {/* User chip */}
          <div
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg"
            style={{ backgroundColor: 'var(--adm-bg)', borderRadius: 'var(--adm-radius)' }}
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{ backgroundColor: 'var(--adm-accent)', color: '#202225' }}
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
            className="p-2 rounded-lg transition-colors"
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
          className="hidden md:flex flex-col flex-shrink-0 w-56 py-5 px-3 overflow-y-auto sticky"
          style={{
            backgroundColor: 'var(--adm-surface)',
            borderRight: '1px solid var(--adm-border)',
            top: 64,
            height: 'calc(100vh - 64px)',
          }}
        >
          <SidebarNav />
        </aside>

        {/* Mobile drawer */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div
              className="fixed inset-0"
              style={{ backgroundColor: 'rgba(0,0,0,.6)' }}
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <div
              className="fixed top-0 left-0 h-full w-64 overflow-y-auto py-5 px-3"
              style={{
                backgroundColor: 'var(--adm-surface)',
                borderRight: '1px solid var(--adm-border)',
                boxShadow: 'var(--adm-shadow-pop)',
              }}
            >
              <div className="flex items-center justify-between px-3 mb-6">
                <span className="text-sm font-semibold" style={{ color: 'var(--adm-text)' }}>OSTA Admin</span>
                <button onClick={() => setIsMobileMenuOpen(false)} style={{ color: 'var(--adm-text-muted)' }}>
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
                    placeholder="Search…"
                    className="w-full pl-8 pr-3 py-2 text-sm outline-none"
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
        <main className="flex-1 min-w-0 p-6 space-y-6">
          {/* Page header */}
          <div>
            <h1 className="text-2xl font-semibold" style={{ color: 'var(--adm-text)', fontWeight: 600 }}>
              {title}
            </h1>
            {description && (
              <p className="mt-1 text-sm" style={{ color: 'var(--adm-text-muted)' }}>{description}</p>
            )}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
