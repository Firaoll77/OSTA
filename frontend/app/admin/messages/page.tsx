'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';
import { ContactMessage } from '@/types';
import AdminLayout from '@/components/AdminLayout';
import { PullToRefresh, SwipeActionRow, EndlessScrollSentinel } from '@/components/MobilePrimitives';

const S = {
  card: { backgroundColor: 'var(--adm-surface)', border: '1px solid var(--adm-border)', borderRadius: 'var(--adm-radius-card)' } as React.CSSProperties,
  textPrimary: { color: 'var(--adm-text)' } as React.CSSProperties,
  textMuted: { color: 'var(--adm-text-muted)' } as React.CSSProperties,
};

export default function MessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [visibleCount, setVisibleCount] = useState(12);

  useEffect(() => { fetchMessages(); }, []);

  const fetchMessages = async () => {
    try {
      const r = await api.get('/contact');
      setMessages(r.data);
    } catch { toast.error('Failed to fetch messages'); }
    finally { setLoading(false); }
  };

  const markAsRead = async (id: string) => {
    try {
      await api.put(`/contact/${id}/read`);
      setMessages(prev => prev.map(m => m._id === id ? { ...m, isRead: true } : m));
      if (selectedMessage?._id === id) setSelectedMessage(prev => prev ? { ...prev, isRead: true } : null);
    } catch {}
  };

  const deleteMessage = async (id: string) => {
    if (!confirm('Delete this message?')) return;
    try {
      await api.delete(`/contact/${id}`);
      setMessages(prev => prev.filter(m => m._id !== id));
      if (selectedMessage?._id === id) setSelectedMessage(null);
      toast.success('Message deleted.');
    } catch { toast.error('Failed to delete message.'); }
  };

  const filtered = messages.filter(m => filter === 'all' ? true : filter === 'unread' ? !m.isRead : m.isRead);
  const unreadCount = messages.filter(m => !m.isRead).length;

  const TABS = [
    { key: 'all',    label: `All Messages (${messages.length})` },
    { key: 'unread', label: `Unread (${unreadCount})` },
    { key: 'read',   label: `Read (${messages.length - unreadCount})` },
  ];

  return (
    <AdminLayout title="Contact messages" description={`${unreadCount} unread`}>
      {/* Tab bar */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex gap-1 p-1 rounded-lg border" style={{ backgroundColor: 'var(--adm-bg)', borderColor: 'var(--adm-border)' }}>
          {TABS.map(t => (
            <button
              key={t.key}
              onClick={() => setFilter(t.key as any)}
              className="px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors"
              style={filter === t.key
                ? { backgroundColor: 'var(--adm-surface)', color: 'var(--adm-text)' }
                : { backgroundColor: 'transparent', color: 'var(--adm-text-muted)' }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          onClick={fetchMessages}
          className="hidden md:inline-flex items-center justify-center min-h-[44px] text-sm font-medium px-4 py-2 rounded-lg transition-[background-color,transform] active:scale-[0.98]"
          style={{ border: '1px solid var(--adm-border)', color: 'var(--adm-text-muted)', borderRadius: 8, backgroundColor: 'transparent', cursor: 'pointer' }}
        >
          Refresh
        </button>
      </div>

      <PullToRefresh onRefresh={fetchMessages}>
      {loading ? (
        <div className="flex items-center justify-center gap-3 py-16" style={S.textMuted}>
          <div className="w-5 h-5 rounded-full border-2 animate-spin" style={{ borderColor: 'var(--adm-border)', borderTopColor: 'var(--adm-accent)' }} />
          <span className="text-sm">Loading…</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* List */}
          <div className="space-y-2">
            {filtered.length === 0 ? (
              <div className="rounded-xl p-12 text-center" style={S.card}>
                <i className="fi fi-rr-envelope text-3xl block mb-3" style={S.textMuted} />
                <p className="text-sm font-medium" style={S.textPrimary}>No messages</p>
                <p className="text-xs mt-1" style={S.textMuted}>{filter === 'all' ? 'No contact messages yet' : `No ${filter} messages`}</p>
              </div>
            ) : (
              <>
                {filtered.slice(0, visibleCount).map(m => (
                  <SwipeActionRow key={m._id} onDelete={() => deleteMessage(m._id)} deleteLabel="Delete">
                    <div
                      onClick={() => { setSelectedMessage(m); if (!m.isRead) markAsRead(m._id); }}
                      className="rounded-xl p-4 cursor-pointer transition-colors"
                      style={{
                        backgroundColor: selectedMessage?._id === m._id ? 'var(--adm-surface-2)' : 'var(--adm-surface)',
                        border: `1px solid ${selectedMessage?._id === m._id ? 'var(--adm-border-strong)' : 'var(--adm-border)'}`,
                      }}
                    >
                      <div className="flex items-start justify-between mb-1">
                        <p className="text-sm font-medium truncate" style={S.textPrimary}>{m.name}</p>
                        {!m.isRead && <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5" style={{ backgroundColor: 'var(--adm-accent)' }} />}
                      </div>
                      <p className="text-xs truncate mb-1" style={S.textMuted}>{m.email}</p>
                      <p className="text-xs font-medium truncate mb-1" style={S.textPrimary}>{m.subject}</p>
                      <p className="text-xs" style={{ color: 'var(--adm-text-dim)' }}>
                        {new Date(m.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                  </SwipeActionRow>
                ))}
                <EndlessScrollSentinel
                  hasMore={visibleCount < filtered.length}
                  onLoadMore={() => setVisibleCount(c => c + 12)}
                />
              </>
            )}
          </div>

          {/* Detail */}
          <div className="lg:col-span-2">
            {selectedMessage ? (
              <div className="rounded-xl p-6" style={S.card}>
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <h2 className="text-base font-semibold mb-2" style={S.textPrimary}>{selectedMessage.subject}</h2>
                    <div className="flex flex-wrap gap-4 text-xs" style={S.textMuted}>
                      <span><strong style={S.textPrimary}>From:</strong> {selectedMessage.name}</span>
                      <span><strong style={S.textPrimary}>Email:</strong> {selectedMessage.email}</span>
                      <span><strong style={S.textPrimary}>Date:</strong> {new Date(selectedMessage.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                  <button onClick={() => deleteMessage(selectedMessage._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--adm-red)', padding: 4 }} aria-label="Delete message">
                    <i className="fi fi-rr-trash text-sm" />
                  </button>
                </div>
                <div style={{ borderTop: '1px solid var(--adm-border)', paddingTop: 20 }}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap" style={S.textPrimary}>{selectedMessage.message}</p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl p-12 text-center" style={S.card}>
                <i className="fi fi-rr-envelope text-3xl block mb-3" style={S.textMuted} />
                <p className="text-sm font-medium" style={S.textPrimary}>Select a message</p>
                <p className="text-xs mt-1" style={S.textMuted}>Choose a message from the list to view its details</p>
              </div>
            )}
          </div>
        </div>
      )}
      </PullToRefresh>
    </AdminLayout>
  );
}
