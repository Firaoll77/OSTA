"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function ApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;

  const apiBase = useMemo(() => process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000", []);
  const token = useMemo(() => (typeof window !== 'undefined' ? localStorage.getItem('token') : null), []);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [app, setApp] = useState<any>(null);
  const [docs, setDocs] = useState<Array<{ _id: string; filename: string; mimeType?: string; size?: number }>>([]);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!id) return;
    if (!token) { setError('Not authenticated'); setLoading(false); return; }
    const load = async () => {
      try {
        setLoading(true);
        // details
        const res = await fetch(`${apiBase}/applications/${id}`, { headers: { Authorization: `Bearer ${token}` } });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load application');
        setApp(json.application);
        // docs
        const r2 = await fetch(`${apiBase}/applications/${id}/documents`, { headers: { Authorization: `Bearer ${token}` } });
        const j2 = await r2.json();
        if (r2.ok) setDocs(j2.documents || []);
        setError(null);
      } catch (e: any) {
        setError(e.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, apiBase, token]);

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

  const downloadLetter = async () => {
    if (!token) return;
    try {
      setDownloading(true);
      const res = await fetch(`${apiBase}/applications/${id}/letter`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Failed to download letter');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `approval-${id}.pdf`;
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
    <main className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <button onClick={() => router.back()} className="rounded border px-3 py-1.5 text-sm hover:bg-black/[.05] dark:hover:bg-white/[.06]">← Back</button>
        <div className="text-sm text-black/60 dark:text-white/60">Application Detail</div>
      </div>

      {loading && <div className="text-sm">Loading…</div>}
      {error && <div className="text-sm text-red-600">{error}</div>}

      {app && (
        <>
          {/* Summary */}
          <section className="rounded-lg border p-4 text-sm space-y-2">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-semibold">Application #{app._id}</h1>
              {app.status === 'approved' && (
                <button onClick={downloadLetter} disabled={downloading} className="rounded bg-foreground text-background px-3 py-1.5 text-sm font-semibold hover:opacity-90">{downloading? 'Preparing…' : 'Download Approval Letter'}</button>
              )}
            </div>
            <div>
              <span className="font-medium">Status:</span> {app.status}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1">
              <div><span className="font-medium">Submitted:</span> {app.submittedAt ? new Date(app.submittedAt).toLocaleString() : '—'}</div>
              <div><span className="font-medium">Reviewed:</span> {app.reviewedAt ? new Date(app.reviewedAt).toLocaleString() : '—'}</div>
              <div><span className="font-medium">Student:</span> {app.studentId?.name || '—'} ({app.studentId?.email || '—'})</div>
              <div><span className="font-medium">University:</span> {app.universityId?.name || '—'}</div>
              <div><span className="font-medium">Department:</span> {app.department || '—'}</div>
              <div><span className="font-medium">Title:</span> {app.title || 'Internship Application'}</div>
            </div>
          </section>

          {/* Documents */}
          <section className="rounded-lg border p-4 text-sm">
            <div className="font-semibold mb-2">Uploaded Documents</div>
            {docs.length === 0 && <div className="text-black/60 dark:text_white/60">No documents uploaded.</div>}
            {docs.length > 0 && (
              <ul className="space-y-2">
                {docs.map((d) => (
                  <li key={d._id} className="flex items-center justify-between gap-2 rounded border px-2 py-1">
                    <div className="truncate">
                      <span className="font-medium">{d.filename}</span>
                      <span className="ml-2 text-black/50 dark:text-white/50">{d.mimeType || ''}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => downloadDoc(d._id, d.filename)} className="rounded border px-2 py-1 hover:bg-black/[.05] dark:hover:bg-white/[.06]">Download</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Actions */}
          <section className="rounded-lg border p-4 text-sm">
            <div className="font-semibold mb-2">Actions</div>
            {app.status === 'rejected' ? (
              <button onClick={() => alert('Edit flow not implemented yet')} className="rounded border px-3 py-2 hover:bg-black/[.05] dark:hover:bg_white/[.06]">Edit and Resubmit (coming soon)</button>
            ) : (
              <div className="text-black/60 dark:text_white/60">Editing is disabled unless your application is rejected.</div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
