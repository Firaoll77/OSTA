"use client";

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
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

type FilterKey = 'all' | 'high' | 'info' | 'warning' | 'success';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'high', label: 'High priority' },
  { key: 'info', label: 'Notices' },
  { key: 'warning', label: 'Warnings' },
  { key: 'success', label: 'Updates' },
];

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterKey>('all');

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/announcements');
      setAnnouncements(response.data.announcements || []);
    } catch (e: any) {
      setError(e?.response?.data?.error || e.message || 'Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    if (filter === 'all') return announcements;
    if (filter === 'high') return announcements.filter((a) => a.priority === 'high');
    return announcements.filter((a) => a.type === filter);
  }, [announcements, filter]);

  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16">
      {/* Publication header */}
      <header className="pb-6 border-b border-border">
        <h1 className="text-3xl sm:text-[34px] font-medium tracking-[-0.02em] text-foreground">
          Announcements
        </h1>
        <p className="mt-2 text-[15px] text-muted-foreground">
          Updates, deadlines, and placement notices from Oromia Science and Technology Authority.
        </p>

        {/* Simple underline tabs — only when there are multiple notices to filter */}
        {!loading && !error && announcements.length > 1 && (
          <nav className="mt-6 flex items-center gap-5 overflow-x-auto -mb-[25px]" aria-label="Filter announcements">
            {FILTERS.map((f) => {
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={`pb-3 text-sm whitespace-nowrap border-b-2 transition-colors ${
                    active
                      ? 'border-primary text-foreground font-medium'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Notice ledger */}
      <section>
        {loading ? (
          <div className="divide-y divide-border">
            {[0, 1].map((i) => (
              <div key={i} className="py-8 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-3 sm:gap-8">
                <div className="h-4 w-24 rounded bg-card" />
                <div className="space-y-3">
                  <div className="h-5 w-2/3 rounded bg-card" />
                  <div className="h-4 w-full rounded bg-card" />
                  <div className="h-4 w-4/5 rounded bg-card" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="py-12">
            <p className="text-sm font-medium text-foreground">Could not load announcements.</p>
            <p className="text-sm text-muted-foreground mt-1">{error}</p>
            <button
              onClick={fetchAnnouncements}
              className="mt-4 text-sm font-medium text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        ) : announcements.length === 0 ? (
          <div className="py-16">
            <p className="text-[15px] text-foreground">No announcements have been published yet.</p>
            <p className="text-sm text-muted-foreground mt-1">
              Deadlines and placement updates will be posted here.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12">
            <p className="text-sm text-muted-foreground">
              No notices in this category.{' '}
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="text-primary hover:underline"
              >
                Show all
              </button>
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((announcement) => {
              const dateObj = new Date(announcement.createdAt);
              const isHigh = announcement.priority === 'high';

              return (
                <article
                  key={announcement._id}
                  className="py-8 sm:py-10 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-2 sm:gap-8 items-start"
                >
                  <div className="font-mono text-xs tabular-nums text-muted-foreground pt-1">
                    <time dateTime={announcement.createdAt}>
                      {dateObj.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </time>
                  </div>

                  <div className="min-w-0">
                    {isHigh && (
                      <p className="text-xs font-medium text-[#E05A47] mb-1.5">
                        Important
                      </p>
                    )}

                    <h2 className="text-lg sm:text-xl font-medium tracking-[-0.01em] text-foreground leading-snug">
                      {announcement.title}
                    </h2>

                    <div
                      className="mt-3 text-[15px] text-muted-foreground leading-[1.65] max-w-[62ch]"
                      dangerouslySetInnerHTML={{
                        __html: announcement.content.replace(/\n/g, '<br>'),
                      }}
                    />

                    <div className="mt-5">
                      <Link
                        href="/apply"
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        Go to application
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Quiet text footer */}
      <footer className="pt-8 border-t border-border text-sm text-muted-foreground flex flex-wrap items-center gap-x-6 gap-y-2">
        <span>Need help with an announcement?</span>
        <div className="flex items-center gap-5">
          <Link href="/contact" className="text-foreground hover:text-primary transition-colors underline underline-offset-4 decoration-border hover:decoration-primary">
            Contact office
          </Link>
          <Link href="/faq" className="text-foreground hover:text-primary transition-colors underline underline-offset-4 decoration-border hover:decoration-primary">
            Read FAQ
          </Link>
        </div>
      </footer>
    </main>
  );
}
