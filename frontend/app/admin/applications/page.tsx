"use client";

import Link from "next/link";
import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import React from "react";
import api from "@/lib/api";
import { getErrorMessage } from "@/lib/error-handler";
import { Application } from "@/types";
import AdminLayout from "@/components/AdminLayout";

// ─── types ───────────────────────────────────────────────────────────────────
type DocItem = { _id: string; filename: string; mimeType?: string };

// ─── helpers ─────────────────────────────────────────────────────────────────
const STATUS_MAP: Record<string, { label: string; dot: string; text: string }> = {
  submitted:              { label: "Pending",      dot: "#EDBF9B", text: "#EDBF9B" },
  under_review:           { label: "Under Review", dot: "#FD7B41", text: "#FD7B41" },
  pending_letter_upload:  { label: "Need Letter",  dot: "#ff7849", text: "#ff7849" },
  approved:               { label: "Approved",     dot: "#58B884", text: "#58B884" },
  rejected:               { label: "Rejected",     dot: "#ff5630", text: "#ff5630" },
  requested_more_docs:    { label: "More Docs",    dot: "#7635dc", text: "#7635dc" },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_MAP[status] ?? { label: status, dot: "#637381", text: "#637381" };
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium">
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: cfg.dot }} />
      <span style={{ color: cfg.text }}>{cfg.label}</span>
    </span>
  );
}

// ─── tabs config ──────────────────────────────────────────────────────────────
const TABS = [
  { key: "all",                   label: "All" },
  { key: "submitted",             label: "Pending Review" },
  { key: "pending_letter_upload", label: "Need Letter" },
  { key: "approved",              label: "Approved" },
  { key: "rejected",              label: "Rejected" },
];

// ─── main page ────────────────────────────────────────────────────────────────
export default function AdminApplicationsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm">Loading…</div>}>
      <AdminApplicationsContent />
    </Suspense>
  );
}

function AdminApplicationsContent() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status") || "all";

  const [searchTerm, setSearchTerm]           = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [apps, setApps]                       = useState<Application[]>([]);
  const [loading, setLoading]                 = useState(false);
  const [error, setError]                     = useState<string | null>(null);

  // inline review state (for Pending Review tab)
  const [expanded, setExpanded]               = useState<string | null>(null);
  const [docs, setDocs]                       = useState<Record<string, DocItem[]>>({});
  const [comments, setComments]               = useState<Record<string, string>>({});
  const [actionMsg, setActionMsg]             = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [docPreview, setDocPreview]           = useState<{ url: string; mime: string } | null>(null);

  // debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const params: Record<string, string> = {};
      if (status !== "all") params.status = status;
      if (debouncedSearch) params.search = debouncedSearch;
      const res = await api.get("/applications", { params });
      setApps(res.data?.applications || []);
      setError(null);
    } catch (e: any) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [status, debouncedSearch]);

  useEffect(() => { load(); }, [load]);

  // download approved CSV
  const downloadApproved = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) return;
    try {
      const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      const res  = await fetch(`${base}/applications/approved/download`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href = url; a.download = `approved_${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
    } catch (e: any) { alert(e.message || "Download failed"); }
  };

  // inline review helpers
  const toggleExpand = async (appId: string) => {
    if (expanded === appId) { setExpanded(null); return; }
    setExpanded(appId);
    if (!docs[appId]) {
      try {
        const res = await api.get(`/applications/${appId}/documents`);
        setDocs(prev => ({ ...prev, [appId]: res.data?.documents || [] }));
      } catch {}
    }
  };

  const decide = async (appId: string, action: "approve" | "reject" | "request_more_docs") => {
    try {
      const comment = comments[appId] || "";
      if (action === "approve") {
        await api.post(`/applications/${appId}/approve`, { comment });
        setActionMsg({ type: "ok", text: "Application approved. Upload the letter next." });
      } else {
        await api.post(`/applications/${appId}/decision`, { action, comment });
        setActionMsg({ type: "ok", text: `Application ${action.replace(/_/g, " ")}.` });
      }
      setTimeout(() => setActionMsg(null), 4000);
      setExpanded(null);
      await load();
    } catch (e: any) {
      setActionMsg({ type: "err", text: e?.response?.data?.error || e.message || "Action failed" });
      setTimeout(() => setActionMsg(null), 4000);
    }
  };

  const previewDoc = async (docId: string, mime?: string) => {
    try {
      const res  = await api.get(`/applications/documents/${docId}/download`, { responseType: "blob" });
      const url  = URL.createObjectURL(res.data as Blob);
      setDocPreview({ url, mime: mime || "application/octet-stream" });
    } catch {}
  };

  const downloadDoc = async (docId: string, filename: string) => {
    try {
      const res = await api.get(`/applications/documents/${docId}/download`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data as Blob);
      const a   = document.createElement("a");
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
    } catch {}
  };

  const isPendingTab = status === "submitted";

  return (
    <AdminLayout title="Applications" description="View and manage all student internship applications.">

      {/* ── Toolbar ─────────────────────────────────────────────────────── */}
      <div className="rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between"
           style={{ backgroundColor: "var(--adm-surface)", boxShadow: "var(--adm-shadow-card)" }}>
        {/* Search */}
        <div className="relative flex-1 max-w-sm w-full">
          <i className="fi fi-rr-search absolute left-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none"
             style={{ color: "var(--adm-text-muted)" }} />
          <input
            type="text"
            placeholder="Search by ID, name, or university…"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm outline-none"
            style={{
              borderRadius: "var(--adm-radius)",
              border: "1px solid var(--adm-border)",
              backgroundColor: "var(--adm-bg)",
              color: "var(--adm-text)",
            }}
          />
        </div>
        {/* Download button */}
        <button
          onClick={downloadApproved}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors flex-shrink-0"
          style={{
            borderRadius: "var(--adm-radius)",
            border: "1px solid var(--adm-border)",
            color: "var(--adm-text-muted)",
            backgroundColor: "var(--adm-bg)",
          }}
          onMouseEnter={e => { e.currentTarget.style.color = "var(--adm-text)"; }}
          onMouseLeave={e => { e.currentTarget.style.color = "var(--adm-text-muted)"; }}
        >
          <i className="fi fi-rr-download text-sm" />
          Download Approved
        </button>
      </div>

      {/* ── Tabs ────────────────────────────────────────────────────────── */}
      <div className="flex gap-2 overflow-x-auto">
        {TABS.map(tab => {
          const active = status === tab.key;
          return (
            <Link
              key={tab.key}
              href={tab.key === "all" ? "/admin/applications" : `/admin/applications?status=${tab.key}`}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap flex-shrink-0"
              style={{
                borderRadius: "var(--adm-radius)",
                backgroundColor: active ? "var(--adm-accent)" : "var(--adm-surface)",
                color: active ? "#202225" : "var(--adm-text-muted)",
                border: `1px solid ${active ? "var(--adm-accent)" : "var(--adm-border)"}`,
              }}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* ── Feedback bar ────────────────────────────────────────────────── */}
      {actionMsg && (
        <div className="rounded-xl px-4 py-3 text-sm"
             style={{
               backgroundColor: actionMsg.type === "ok" ? "rgba(88,184,132,.12)" : "rgba(255,86,48,.12)",
               color: actionMsg.type === "ok" ? "#58B884" : "#ff5630",
               border: `1px solid ${actionMsg.type === "ok" ? "rgba(88,184,132,.3)" : "rgba(255,86,48,.3)"}`,
             }}>
          {actionMsg.text}
        </div>
      )}

      {loading && (
        <div className="flex items-center gap-3 py-10 justify-center" style={{ color: "var(--adm-text-muted)" }}>
          <div className="w-5 h-5 rounded-full border-2 border-t-transparent animate-spin"
               style={{ borderColor: "var(--adm-border)", borderTopColor: "var(--adm-accent)" }} />
          <span className="text-sm">Loading…</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl px-4 py-3 text-sm"
             style={{ backgroundColor: "rgba(255,86,48,.12)", color: "#ff5630", border: "1px solid rgba(255,86,48,.3)" }}>
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="rounded-2xl overflow-hidden"
             style={{ backgroundColor: "var(--adm-surface)", boxShadow: "var(--adm-shadow-card)" }}>

          {/* Table header */}
          <div className="hidden lg:grid px-5 py-3 text-xs font-semibold uppercase tracking-widest"
               style={{
                 color: "var(--adm-text-muted)",
                 borderBottom: "1px solid var(--adm-border)",
                 backgroundColor: "var(--adm-bg)",
                 gridTemplateColumns: isPendingTab ? "2fr 2fr 1fr 1fr 1fr" : "2fr 2fr 1fr 1fr 80px",
                 letterSpacing: "0.08em",
               }}>
            <span>Student</span>
            <span>University</span>
            <span>Status</span>
            <span>Submitted</span>
            <span>Action</span>
          </div>

          {apps.length === 0 && (
            <div className="py-16 text-center text-sm" style={{ color: "var(--adm-text-muted)" }}>
              No applications found
            </div>
          )}

          <div>
            {apps.map((a, idx) => {
              const studentName = typeof a.studentId === "object" && a.studentId?.name
                ? a.studentId.name : a.studentName || "Unknown";
              const studentEmail = typeof a.studentId === "object" ? a.studentId?.email : "";
              const uniName = typeof a.universityId === "object" && a.universityId?.name
                ? a.universityId.name : a.universityName || "Unknown";
              const uniCode = typeof a.universityId === "object" ? a.universityId?.code : "";
              const isExpanded = expanded === a._id;

              return (
                <React.Fragment key={a._id}>
                  {/* ── Desktop row ── */}
                  <div
                    className="hidden lg:grid px-5 py-3.5 items-center transition-colors"
                    style={{
                      gridTemplateColumns: isPendingTab ? "2fr 2fr 1fr 1fr 1fr" : "2fr 2fr 1fr 1fr 80px",
                      borderTop: idx === 0 ? "none" : `1px solid var(--adm-border)`,
                    }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = "rgba(255,255,255,.03)")}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
                  >
                    <div>
                      <p className="text-sm font-medium" style={{ color: "var(--adm-text)" }}>{studentName}</p>
                      {studentEmail && <p className="text-xs mt-0.5" style={{ color: "var(--adm-text-muted)" }}>{studentEmail}</p>}
                    </div>
                    <div>
                      <p className="text-sm" style={{ color: "var(--adm-text)" }}>{uniName}</p>
                      {uniCode && (
                        <span className="text-xs font-mono px-1.5 py-0.5 rounded mt-0.5 inline-block"
                              style={{ backgroundColor: "var(--adm-bg)", color: "var(--adm-text-muted)" }}>
                          {uniCode}
                        </span>
                      )}
                    </div>
                    <StatusBadge status={a.status} />
                    <span className="text-sm" style={{ color: "var(--adm-text-muted)" }}>
                      {a.createdAt ? new Date(a.createdAt).toLocaleDateString() : "—"}
                    </span>
                    <div className="flex items-center gap-2">
                      {isPendingTab && (
                        <button
                          onClick={() => toggleExpand(a._id)}
                          className="text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
                          style={{
                            borderRadius: "var(--adm-radius)",
                            border: "1px solid var(--adm-border)",
                            color: isExpanded ? "var(--adm-accent)" : "var(--adm-text-muted)",
                            backgroundColor: isExpanded ? "rgba(253,123,65,.08)" : "transparent",
                          }}
                        >
                          {isExpanded ? "Close" : "Review"}
                        </button>
                      )}
                      <Link
                        href={`/admin/applications/${a._id}`}
                        className="text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
                        style={{
                          borderRadius: "var(--adm-radius)",
                          border: "1px solid var(--adm-border)",
                          color: "var(--adm-text-muted)",
                        }}
                        onMouseEnter={e => { e.currentTarget.style.color = "var(--adm-text)"; }}
                        onMouseLeave={e => { e.currentTarget.style.color = "var(--adm-text-muted)"; }}
                      >
                        Open
                      </Link>
                    </div>
                  </div>

                  {/* ── Inline review panel (Pending tab only) ── */}
                  {isPendingTab && isExpanded && (
                    <div className="hidden lg:block px-5 pb-5 pt-2"
                         style={{ borderTop: `1px solid var(--adm-border)`, backgroundColor: "rgba(0,0,0,.12)" }}>
                      <ReviewPanel
                        appId={a._id}
                        docs={docs[a._id]}
                        comment={comments[a._id] || ""}
                        onCommentChange={v => setComments(prev => ({ ...prev, [a._id]: v }))}
                        onDecide={action => decide(a._id, action)}
                        onPreview={previewDoc}
                        onDownload={downloadDoc}
                      />
                    </div>
                  )}

                  {/* ── Mobile card ── */}
                  <div
                    className="lg:hidden px-4 py-4"
                    style={{ borderTop: idx === 0 ? "none" : `1px solid var(--adm-border)` }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-sm font-medium" style={{ color: "var(--adm-text)" }}>{studentName}</p>
                        {studentEmail && <p className="text-xs mt-0.5" style={{ color: "var(--adm-text-muted)" }}>{studentEmail}</p>}
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                    <p className="text-xs mb-1" style={{ color: "var(--adm-text-muted)" }}>{uniName}</p>
                    <p className="text-xs mb-3" style={{ color: "var(--adm-text-dim)" }}>
                      {a.createdAt ? new Date(a.createdAt).toLocaleDateString() : "—"}
                    </p>
                    <div className="flex gap-2">
                      {isPendingTab && (
                        <button
                          onClick={() => toggleExpand(a._id)}
                          className="flex-1 text-xs font-medium py-2 rounded-lg transition-colors"
                          style={{
                            border: "1px solid var(--adm-border)",
                            color: isExpanded ? "var(--adm-accent)" : "var(--adm-text-muted)",
                            backgroundColor: isExpanded ? "rgba(253,123,65,.08)" : "transparent",
                            borderRadius: "var(--adm-radius)",
                          }}
                        >
                          {isExpanded ? "Close" : "Review"}
                        </button>
                      )}
                      <Link
                        href={`/admin/applications/${a._id}`}
                        className="flex-1 text-xs font-medium py-2 rounded-lg text-center transition-colors"
                        style={{
                          border: "1px solid var(--adm-border)",
                          color: "var(--adm-text-muted)",
                          borderRadius: "var(--adm-radius)",
                        }}
                      >
                        Open
                      </Link>
                    </div>
                    {isPendingTab && isExpanded && (
                      <div className="mt-4 pt-4" style={{ borderTop: `1px solid var(--adm-border)` }}>
                        <ReviewPanel
                          appId={a._id}
                          docs={docs[a._id]}
                          comment={comments[a._id] || ""}
                          onCommentChange={v => setComments(prev => ({ ...prev, [a._id]: v }))}
                          onDecide={action => decide(a._id, action)}
                          onPreview={previewDoc}
                          onDownload={downloadDoc}
                        />
                      </div>
                    )}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Doc preview modal ───────────────────────────────────────────── */}
      {docPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
             style={{ backgroundColor: "rgba(0,0,0,.7)" }}>
          <div className="rounded-2xl overflow-hidden w-full max-w-4xl max-h-[90vh] flex flex-col"
               style={{ backgroundColor: "var(--adm-surface)", boxShadow: "var(--adm-shadow-pop)" }}>
            <div className="flex items-center justify-between px-5 py-4"
                 style={{ borderBottom: "1px solid var(--adm-border)" }}>
              <span className="text-sm font-semibold" style={{ color: "var(--adm-text)" }}>Document Preview</span>
              <button onClick={() => setDocPreview(null)} style={{ color: "var(--adm-text-muted)" }}>
                <i className="fi fi-rr-cross text-sm" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              {docPreview.mime.startsWith("image/") ? (
                <img src={docPreview.url} alt="Preview" className="max-w-full h-auto mx-auto" />
              ) : docPreview.mime === "application/pdf" ? (
                <iframe src={docPreview.url} className="w-full h-[70vh] border-0" />
              ) : (
                <p className="text-center py-10 text-sm" style={{ color: "var(--adm-text-muted)" }}>
                  Preview not available for this file type.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

// ─── ReviewPanel (inline in Pending tab) ─────────────────────────────────────
function ReviewPanel({
  appId, docs, comment, onCommentChange, onDecide, onPreview, onDownload,
}: {
  appId: string;
  docs: DocItem[] | undefined;
  comment: string;
  onCommentChange: (v: string) => void;
  onDecide: (action: "approve" | "reject" | "request_more_docs") => void;
  onPreview: (id: string, mime?: string) => void;
  onDownload: (id: string, filename: string) => void;
}) {
  return (
    <div className="space-y-4">
      {/* Documents */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest mb-2"
           style={{ color: "var(--adm-text-muted)", letterSpacing: "0.08em" }}>
          Documents
        </p>
        {!docs && (
          <p className="text-xs" style={{ color: "var(--adm-text-muted)" }}>Loading…</p>
        )}
        {docs && docs.length === 0 && (
          <p className="text-xs" style={{ color: "var(--adm-text-muted)" }}>No documents uploaded.</p>
        )}
        {docs && docs.length > 0 && (
          <div className="space-y-1.5">
            {docs.map(doc => (
              <div
                key={doc._id}
                className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg"
                style={{ backgroundColor: "var(--adm-bg)", border: "1px solid var(--adm-border)", borderRadius: "var(--adm-radius)" }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <i className="fi fi-rr-file text-sm flex-shrink-0" style={{ color: "var(--adm-text-muted)" }} />
                  <span className="text-xs truncate" style={{ color: "var(--adm-text)" }}>{doc.filename}</span>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button onClick={() => onPreview(doc._id, doc.mimeType)}
                          className="text-xs font-medium transition-colors"
                          style={{ color: "var(--adm-accent)" }}>
                    Preview
                  </button>
                  <button onClick={() => onDownload(doc._id, doc.filename)}
                          className="text-xs font-medium transition-colors"
                          style={{ color: "var(--adm-text-muted)" }}>
                    Download
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Comment */}
      <textarea
        rows={2}
        placeholder="Add a comment (optional)…"
        value={comment}
        onChange={e => onCommentChange(e.target.value)}
        className="w-full text-sm px-3 py-2 outline-none resize-none"
        style={{
          borderRadius: "var(--adm-radius)",
          border: "1px solid var(--adm-border)",
          backgroundColor: "var(--adm-bg)",
          color: "var(--adm-text)",
        }}
      />

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onDecide("approve")}
          className="px-4 py-2 text-sm font-medium rounded-lg transition-colors"
          style={{ backgroundColor: "rgba(88,184,132,.2)", color: "#58B884", border: "1px solid rgba(88,184,132,.3)", borderRadius: "var(--adm-radius)" }}
          onMouseEnter={e => (e.currentTarget.style.backgroundColor = "rgba(88,184,132,.3)")}
          onMouseLeave={e => (e.currentTarget.style.backgroundColor = "rgba(88,184,132,.2)")}
        >
          Approve
        </button>
        <button
          onClick={() => onDecide("reject")}
          className="px-4 py-2 text-sm font-medium rounded-lg transition-colors"
          style={{ backgroundColor: "rgba(255,86,48,.2)", color: "#ff5630", border: "1px solid rgba(255,86,48,.3)", borderRadius: "var(--adm-radius)" }}
          onMouseEnter={e => (e.currentTarget.style.backgroundColor = "rgba(255,86,48,.3)")}
          onMouseLeave={e => (e.currentTarget.style.backgroundColor = "rgba(255,86,48,.2)")}
        >
          Reject
        </button>
        <button
          onClick={() => onDecide("request_more_docs")}
          className="px-4 py-2 text-sm font-medium rounded-lg transition-colors"
          style={{ border: "1px solid var(--adm-border)", color: "var(--adm-text-muted)", borderRadius: "var(--adm-radius)" }}
          onMouseEnter={e => { e.currentTarget.style.color = "var(--adm-text)"; e.currentTarget.style.borderColor = "var(--adm-text-muted)"; }}
          onMouseLeave={e => { e.currentTarget.style.color = "var(--adm-text-muted)"; e.currentTarget.style.borderColor = "var(--adm-border)"; }}
        >
          Request More Docs
        </button>
      </div>
    </div>
  );
}
