"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import React from "react";
import api from "@/lib/api";
import AdminLayout from "@/components/AdminLayout";

type AppItem = {
  _id: string;
  status: string;
  createdAt?: string;
  studentId?: string;
  universityId?: string;
};

type DocItem = {
  _id: string;
  filename: string;
  mimeType?: string;
  size?: number;
};

export default function AdminReviewPage() {
  const [apps, setApps] = useState<AppItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionComments, setActionComments] = useState<Record<string, string>>({});
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState<{
    type: 'success' | 'error' | 'info';
    title: string;
    message: string;
  } | null>(null);
  const [docs, setDocs] = useState<Record<string, DocItem[]>>({});
  const [docPreview, setDocPreview] = useState<{ url: string; type: string } | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const reloadApps = async () => {
    try {
      setLoading(true);
      const res = await api.get('/applications', { params: { status: 'submitted' } });
      setApps(res.data?.applications || []);
      setError(null);
    } catch (e: any) {
      setError(e?.response?.data?.error || e.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const showCustomNotification = (type: 'success' | 'error' | 'info', title: string, message: string) => {
    setNotificationData({ type, title, message });
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
    }, 4000);
  };

  const decide = async (appId: string, action: 'approve' | 'reject' | 'request_more_docs') => {
    try {
      const comment = actionComments[appId] || '';

      if (action === 'approve') {
        await api.post(`/applications/${appId}/approve`, { comment });
        showCustomNotification('info', 'Approval Email Sent!', 'Please upload the letter next from the applications list.');
      } else {
        await api.post(`/applications/${appId}/decision`, { action, comment });
        showCustomNotification('success', 'Action Completed', `Application ${action.replace('_', ' ')}.`);
      }

      await reloadApps();
    } catch (e: any) {
      showCustomNotification('error', 'Action Failed', e?.response?.data?.error || e.message || 'Failed');
    }
  };

  useEffect(() => {
    reloadApps();
  }, []);

  const toggleViewDocs = async (appId: string) => {
    if (expanded === appId) {
      setExpanded(null);
      return;
    }
    setExpanded(appId);
    if (!docs[appId]) {
      try {
        const res = await api.get(`/applications/${appId}/documents`);
        setDocs((prev) => ({ ...prev, [appId]: res.data?.documents || [] }));
      } catch (e: any) {
        alert(e?.response?.data?.error || e.message || 'Failed to load documents');
      }
    }
  };

  const downloadDoc = async (docId: string, filename: string) => {
    try {
      const res = await api.get(`/applications/documents/${docId}/download`, { responseType: 'blob' });
      const blob = res.data as Blob;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || 'document';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      alert(e?.response?.data?.error || e.message || 'Download failed');
    }
  };

  const previewDoc = async (docId: string, mimeType?: string) => {
    try {
      const res = await api.get(`/applications/documents/${docId}/download`, { responseType: 'blob' });
      const blob = res.data as Blob;
      const url = URL.createObjectURL(blob);
      setDocPreview({ url, type: mimeType || 'application/octet-stream' });
    } catch (e: any) {
      alert(e?.response?.data?.error || e.message || 'Preview failed');
    }
  };

  return (
    <AdminLayout 
      title="Pending Applications" 
      description="Review and make decisions on submitted applications."
    >
      {showNotification && notificationData && (
        <div className={`rounded border p-4 mb-4 ${
          notificationData.type === 'success' ? 'border-green-200 bg-green-50 text-green-800' :
          notificationData.type === 'error' ? 'border-red-200 bg-red-50 text-red-800' :
          'border-blue-200 bg-blue-50 text-blue-800'
        }`}>
          <div className="font-semibold">{notificationData.title}</div>
          <div className="text-sm">{notificationData.message}</div>
        </div>
      )}

      {loading && <div className="text-sm">Loading...</div>}
      {error && <div className="text-sm text-red-600">{error}</div>}

      {!loading && !error && (
        <>
          {/* Desktop Table View */}
          <div className="hidden lg:block rounded-xl border bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <Th>Application ID</Th>
                  <Th>Status</Th>
                  <Th>Created</Th>
                  <Th>Action</Th>
                </tr>
              </thead>
              <tbody>
                {apps.map((a) => (
                  <React.Fragment key={a._id}>
                    <tr>
                      <Td>
                        <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-xs font-mono">{a._id}</code>
                      </Td>
                      <Td>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300">
                          {a.status}
                        </span>
                      </Td>
                      <Td className="text-gray-600 dark:text-gray-400">{a.createdAt ? new Date(a.createdAt).toLocaleString() : '—'}</Td>
                      <Td>
                        <div className="flex gap-2">
                          <button onClick={() => toggleViewDocs(a._id)} className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 transition-all duration-200">
                            View
                          </button>
                          <Link href={`/admin/applications/${a._id}`} className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 transition-all duration-200">
                            Open
                          </Link>
                        </div>
                      </Td>
                    </tr>
                    {expanded === a._id && (
                      <tr>
                        <td colSpan={4} className="px-6 py-4 border-t bg-gray-50 dark:bg-gray-800/50">
                          <div className="rounded-xl border bg-white dark:bg-gray-800 p-4 shadow-sm">
                            <div className="flex items-center gap-2 font-semibold mb-3 text-gray-800 dark:text-gray-200">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                              <span>Documents</span>
                            </div>
                            {!docs[a._id] && <div className="text-xs">Loading documents...</div>}
                            {docs[a._id] && docs[a._id].length === 0 && (
                              <div className="text-xs text-gray-500">No documents uploaded</div>
                            )}
                            {docs[a._id] && docs[a._id].length > 0 && (
                              <div className="space-y-2">
                                {docs[a._id].map((doc) => (
                                  <div key={doc._id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                                    <div className="flex items-center gap-2">
                                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                      </svg>
                                      <span className="text-sm font-medium">{doc.filename}</span>
                                    </div>
                                    <div className="flex gap-2">
                                      <button onClick={() => previewDoc(doc._id, doc.mimeType)} className="text-xs text-blue-600 hover:text-blue-800">
                                        Preview
                                      </button>
                                      <button onClick={() => downloadDoc(doc._id, doc.filename)} className="text-xs text-gray-600 hover:text-gray-800">
                                        Download
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                            <div className="mt-4 space-y-3">
                              <textarea
                                placeholder="Add a comment (optional)..."
                                value={actionComments[a._id] || ''}
                                onChange={(e) => setActionComments((prev) => ({ ...prev, [a._id]: e.target.value }))}
                                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:ring-2 focus:ring-gray-400 focus:border-gray-400"
                                rows={2}
                              />
                              <div className="flex gap-2">
                                <button onClick={() => decide(a._id, 'approve')} className="flex-1 rounded-lg bg-green-600 text-white px-4 py-2 text-sm font-medium hover:bg-green-700 transition-colors">
                                  Approve
                                </button>
                                <button onClick={() => decide(a._id, 'reject')} className="flex-1 rounded-lg bg-red-600 text-white px-4 py-2 text-sm font-medium hover:bg-red-700 transition-colors">
                                  Reject
                                </button>
                                <button onClick={() => decide(a._id, 'request_more_docs')} className="flex-1 rounded-lg border border-gray-300 bg-white text-gray-700 px-4 py-2 text-sm font-medium hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors">
                                  Request More Docs
                                </button>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
            {apps.length === 0 && (
              <div className="p-8 text-center text-gray-500">No pending applications</div>
            )}
          </div>

          {/* Mobile Card View */}
          <div className="lg:hidden space-y-4">
            {apps.map((a) => (
              <div key={a._id} className="rounded-xl border bg-white dark:bg-gray-800 p-4 shadow-sm">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-xs font-mono">{a._id}</code>
                    <div className="text-sm text-gray-500 mt-1">{a.createdAt ? new Date(a.createdAt).toLocaleString() : '—'}</div>
                  </div>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300">
                    {a.status}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => toggleViewDocs(a._id)} className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 transition-all duration-200">
                    View Documents
                  </button>
                  <Link href={`/admin/applications/${a._id}`} className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700 transition-all duration-200 text-center">
                    Open
                  </Link>
                </div>
                {expanded === a._id && (
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="font-semibold mb-2 text-gray-800 dark:text-gray-200">Documents</div>
                    {!docs[a._id] && <div className="text-xs">Loading documents...</div>}
                    {docs[a._id] && docs[a._id].length === 0 && (
                      <div className="text-xs text-gray-500">No documents uploaded</div>
                    )}
                    {docs[a._id] && docs[a._id].length > 0 && (
                      <div className="space-y-2 mb-4">
                        {docs[a._id].map((doc) => (
                          <div key={doc._id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                            <span className="text-sm font-medium">{doc.filename}</span>
                            <div className="flex gap-2">
                              <button onClick={() => previewDoc(doc._id, doc.mimeType)} className="text-xs text-blue-600">
                                Preview
                              </button>
                              <button onClick={() => downloadDoc(doc._id, doc.filename)} className="text-xs text-gray-600">
                                Download
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <textarea
                      placeholder="Add a comment (optional)..."
                      value={actionComments[a._id] || ''}
                      onChange={(e) => setActionComments((prev) => ({ ...prev, [a._id]: e.target.value }))}
                      className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm focus:ring-2 focus:ring-gray-400 focus:border-gray-400 mb-3"
                      rows={2}
                    />
                    <div className="space-y-2">
                      <button onClick={() => decide(a._id, 'approve')} className="w-full rounded-lg bg-green-600 text-white px-4 py-2 text-sm font-medium hover:bg-green-700 transition-colors">
                        Approve
                      </button>
                      <button onClick={() => decide(a._id, 'reject')} className="w-full rounded-lg bg-red-600 text-white px-4 py-2 text-sm font-medium hover:bg-red-700 transition-colors">
                        Reject
                      </button>
                      <button onClick={() => decide(a._id, 'request_more_docs')} className="w-full rounded-lg border border-gray-300 bg-white text-gray-700 px-4 py-2 text-sm font-medium hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors">
                        Request More Docs
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {apps.length === 0 && (
              <div className="p-8 text-center text-gray-500">No pending applications</div>
            )}
          </div>
        </>
      )}

      {docPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">Document Preview</h3>
              <button onClick={() => setDocPreview(null)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4">
              {docPreview.type.startsWith('image/') ? (
                <img src={docPreview.url} alt="Preview" className="max-w-full h-auto mx-auto" />
              ) : docPreview.type === 'application/pdf' ? (
                <iframe src={docPreview.url} className="w-full h-[70vh]" />
              ) : (
                <div className="text-center text-gray-500">Preview not available for this file type</div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
      {children}
    </th>
  );
}

function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <td className={`px-4 py-4 text-gray-900 dark:text-gray-100 border-t border-gray-200 dark:border-gray-700 ${className || ''}`}>
      {children}
    </td>
  );
}
