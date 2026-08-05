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
      case 'info': return '📢';
      case 'warning': return '⚠️';
      case 'success': return '✅';
      case 'error': return '🚨';
      default: return '📢';
    }
  };

  const getTypeColors = (type: string) => {
    switch (type) {
      case 'info': return 'border-blue-200 bg-blue-50 dark:bg-blue-900/20';
      case 'warning': return 'border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20';
      case 'success': return 'border-green-200 bg-green-50 dark:bg-green-900/20';
      case 'error': return 'border-red-200 bg-red-50 dark:bg-red-900/20';
      default: return 'border-gray-200 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      {/* Header */}
      <div className="rounded-xl border bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200 mb-2">
              📢 Announcements
            </h1>
            <p className="text-purple-700 dark:text-purple-300 opacity-90">
              Stay updated with the latest news and important information from OSTA.
            </p>
          </div>
          <div className="text-4xl">📰</div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-sm text-gray-500">Loading announcements...</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-300 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 p-6 text-center">
          <div className="text-2xl mb-2">⚠️</div>
          <p className="font-medium">Failed to load announcements</p>
          <p className="text-sm mt-1">{error}</p>
          <button
            onClick={fetchAnnouncements}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      ) : announcements.length === 0 ? (
        <div className="rounded-xl border bg-white dark:bg-gray-800 p-12 text-center shadow-sm">
          <div className="text-4xl mb-4">📭</div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
            No Announcements Yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Check back later for important updates and news from OSTA.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <div
              key={announcement._id}
              className={`rounded-xl border-2 p-6 shadow-sm transition-all duration-300 hover:shadow-md ${getTypeColors(announcement.type)}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">{getTypeIcon(announcement.type)}</div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      {announcement.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityBadge(announcement.priority)}`}>
                        {announcement.priority.toUpperCase()} PRIORITY
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(announcement.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="prose prose-sm max-w-none text-gray-700 dark:text-gray-300">
                <div dangerouslySetInnerHTML={{ __html: announcement.content.replace(/\n/g, '<br>') }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="rounded-xl border bg-white dark:bg-gray-800 p-6 shadow-sm">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Stay Connected
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            For urgent matters or questions, don't hesitate to contact us directly.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="/contact"
              className="inline-flex items-center justify-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
            >
              📧 Contact Us
            </a>
            <a
              href="/faq"
              className="inline-flex items-center justify-center px-4 py-2 border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors font-medium"
            >
              ❓ View FAQ
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
