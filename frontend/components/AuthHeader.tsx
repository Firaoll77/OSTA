'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/language-context';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function AuthHeader() {
  const { t } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    try {
      const userStr = localStorage.getItem('user');
      const token = localStorage.getItem('token');
      
      if (userStr && token) {
        const userData = JSON.parse(userStr);
        setUser(userData);
      }
    } catch (e) {
      console.error('Error parsing user data:', e);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showDropdown]);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setShowDropdown(false);
    router.push('/');
  };

  const getDashboardUrl = () => {
    if (!user) return '/';
    
    switch (user.role) {
      case 'admin':
      case 'osta':
        return '/admin';
      case 'student':
        return '/dashboard';
      default:
        return '/';
    }
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'admin':
        return t('roleAdmin');
      case 'osta':
        return t('roleOstaAdmin');
      case 'student':
        return t('roleStudent');
      default:
        return role;
    }
  };

  if (user) {
    return (
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-border bg-background hover:bg-muted transition-colors text-sm font-medium"
        >
          <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
            {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
          </div>
          <span className="hidden sm:inline">{user.name || user.email}</span>
          <span className="text-xs text-muted-foreground">({getRoleDisplayName(user.role)})</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {showDropdown && (
          <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden">
            <div className="p-3 border-b border-border">
              <div className="font-medium text-sm text-foreground">{user.name || user.email}</div>
              <div className="text-xs text-muted-foreground">{getRoleDisplayName(user.role)}</div>
            </div>
            <div className="py-1">
                <Link
                href={getDashboardUrl()}
                className="block px-3 py-2 text-sm hover:bg-muted transition-colors"
                onClick={() => setShowDropdown(false)}
              >
                {t('dashboard')}
              </Link>
              {(user.role === 'admin' || user.role === 'osta') && (
                <Link
                  href="/admin/settings/profile"
                  className="block px-3 py-2 text-sm hover:bg-muted transition-colors"
                  onClick={() => setShowDropdown(false)}
                >
                  {t('profileSettings')}
                </Link>
              )}
              {user.role === 'student' && (
                <Link
                  href="/dashboard/profile"
                  className="block px-3 py-2 text-sm hover:bg-muted transition-colors"
                  onClick={() => setShowDropdown(false)}
                >
                  {t('profileSettings')}
                </Link>
              )}
              <button
                onClick={logout}
                className="block w-full text-left px-3 py-2 text-sm hover:bg-muted text-[#ff5630] font-medium transition-colors"
              >
                {t('logout')}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href="/login"
      className="inline-flex min-h-[40px] items-center justify-center rounded-md border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted whitespace-nowrap"
    >
      {t('login')}
    </Link>
  );
}
