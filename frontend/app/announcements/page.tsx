"use client";

import { useEffect, useState } from 'react';
import api from '../../lib/api';

interface Announcement {
  _id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success' | 'error';
  priority: 'low' | 'medium' | 'high';
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const response = await api.get('/announcements');
      setAnnouncements(response.data.announcements);
    } catch (e: any) {
      setError(e?.response?.data?.error || e.message || 'Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'info':    return 'fi-rr-megaphone';
      case 'warning': return 'fi-rr-triangle-warning';
      case 'success': return 'fi-rr-check-circle';
      case 'error':   return 'fi-rr-ban';
      default:        return 'fi-rr-megaphone';
    }
  };

  const getTypeColors = (type: string) => {
    switch (type) {
      case 'info':    return 'border-blue-200 bg-blue-50 dark:bg-blue-900/20';
      case 'warning': return 'border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20';
      case 'success': return 'border-green-200 bg-green-50 dark:bg-green-900/20';
      case 'error':   return 'border-red-200 bg-red-50 dark:bg-red-900/20';
      default:        return 'border-gray-200 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const getTypeIconColor = (type: string) => {
    switch (type) {
      case 'info':    return 'text-blue-600';
      case 'warning': return 'text-yellow-600';
      case 'success': return 'text-green-600';
      case 'error':   return 'text-red-600';
      default:        return 'text-gray-600';
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':   return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'low':    return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      default:       return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-3">
          <i className="fi fi-rr-megaphone text-2xl text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">Announcements</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Latest news and important updates from OSTA.
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="text-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-border border-t-foreground mx-auto"></div>
          <p className="mt-4 text-sm text-muted-foreground">Loading announcements…</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-900/20 p-6">
          <div className="flex items-center gap-3 mb-3">
            <i className="fi fi-rr-triangle-warning text-xl text-red-600" />
            <p className="font-medium text-red-700 dark:text-red-300">Failed to load announcements</p>
          </div>
          <p className="text-sm text-red-600 dark:text-red-400 mb-4">{error}</p>
          <button
            onClick={fetchAnnouncements}
            className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
          >
            Try again
          </button>
        </div>
      ) : announcements.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-16 text-center">
          <i className="fi fi-rr-inbox text-4xl text-muted-foreground" />
          <h3 className="text-base font-semibold text-foreground mt-4 mb-1">No announcements yet</h3>
          <p className="text-sm text-muted-foreground">Check back later for important updates from OSTA.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <div
              key={announcement._id}
              className={`rounded-xl border-2 p-6 transition-shadow hover:shadow-sm ${getTypeColors(announcement.type)}`}
            >
              <div className="flex items-start gap-4">
                <i className={`fi ${getTypeIcon(announcement.type)} text-xl mt-0.5 flex-shrink-0 ${getTypeIconColor(announcement.type)}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <h3 className="text-base font-semibold text-foreground">{announcement.title}</h3>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getPriorityBadge(announcement.priority)}`}>
                      {announcement.priority} priority
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">
                    {new Date(announcement.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'long', day: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                  <div
                    className="text-sm text-foreground leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: announcement.content.replace(/\n/g, '<br>') }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="text-base font-semibold text-foreground mb-1">Need more help?</h3>
        <p className="text-sm text-muted-foreground mb-4">
          For urgent matters or questions, contact us directly.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="/contact"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary-hover transition-colors"
          >
            <i className="fi fi-rr-envelope text-sm" />
            Contact us
          </a>
          <a
            href="/faq"
            className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            <i className="fi fi-rr-interrogation text-sm" />
            View FAQ
          </a>
        </div>
      </div>
    </main>
  );
}
