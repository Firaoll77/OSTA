"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";

export default function AdminApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;
  const apiBase = useMemo(
    () => process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
    []
  );
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [app, setApp] = useState<any>(null);
  const [docs, setDocs] = useState<Array<any>>([]);
  const [comment, setComment] = useState("");
  const [signature, setSignature] = useState<any>(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [showApprovalForm, setShowApprovalForm] = useState(false);
  const [approvalLetter, setApprovalLetter] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const load = async () => {
    if (!token || !id) return;
    try {
      setLoading(true);
      const res = await fetch(`${apiBase}/applications/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load application");
      setApp(json.application);

      const r2 = await fetch(`${apiBase}/applications/${id}/documents`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const j2 = await r2.json();
      if (r2.ok) setDocs(j2.documents || []);
      setError(null);
    } catch (e: any) {
      setError(e.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {
    const fetchSignature = async () => {
      if (!token) return;
      try {
        const res = await fetch(`${apiBase}/signatures/current`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const json = await res.json();
          setSignature(json.signature);
        }
      } catch (e) {
        console.error("Failed to fetch signature", e);
      }
    };
    fetchSignature();
  }, [token, apiBase]);

  const handleApproveClick = () => {
    setShowApprovalForm(true);
  };

  const decide = async (
    action: "approve" | "reject" | "request_more_docs"
  ) => {
    if (!token || !id) return;
    try {
      const res = await fetch(`${apiBase}/applications/${id}/decision`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action, comment }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Decision failed");

      if (action === "reject") {
        setSuccessMessage("Application rejected.");
      } else if (action === "request_more_docs") {
        setSuccessMessage("Request for more documents sent to student.");
      }

      setTimeout(() => setSuccessMessage(""), 5000);
      await load();
    } catch (e: any) {
      toast.error(e.message || "Failed to process decision");
    }
  };

  const handleInitialApproval = async () => {
    if (!token || !id) return;

    try {
      const res = await fetch(`${apiBase}/applications/${id}/approve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ comment }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Approval failed");

      setSuccessMessage(
        "Approval email sent. Please check your email for the student info template."
      );
      setShowApprovalForm(false);

      setTimeout(() => setSuccessMessage(""), 5000);
      await load();
    } catch (e: any) {
      toast.error(e.message || "Failed to approve application");
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf") {
        setApprovalLetter(droppedFile);
      } else {
        toast.error("Please upload a PDF file only");
      }
    }
  };

  const handleLetterUpload = async () => {
    if (!token || !id) return;

    if (!approvalLetter) {
      toast.error("Please upload an approval letter PDF");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("approvalLetter", approvalLetter);

      const res = await fetch(`${apiBase}/applications/${id}/upload-letter`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");

      setSuccessMessage(
        "Letter uploaded successfully. Student has been notified."
      );
      setApprovalLetter(null);
      setShowApprovalForm(false);

      setTimeout(() => setSuccessMessage(""), 5000);
      await load();
    } catch (e: any) {
      toast.error(e.message || "Failed to upload letter");
    }
  };

  const signAndApprove = async () => {
    if (!token || !id || !signature) {
      toast.error("No signature uploaded or user not authenticated.");
      return;
    }
    try {
      const res = await fetch(`${apiBase}/signatures/sign/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ comment }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to sign and approve");
      setSuccessMessage("Application signed and approved successfully.");
      setTimeout(() => setSuccessMessage(""), 5000);
      await load();
    } catch (e: any) {
      toast.error(e.message || "Failed to sign and approve");
    }
  };

  const downloadDoc = async (docId: string, filename: string) => {
    if (!token) return;
    try {
      const res = await fetch(
        `${apiBase}/applications/documents/${docId}/download`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename || "document";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      toast.error(e.message || "Download failed");
    }
  };

  const viewDoc = async (docId: string) => {
    if (!token) return;
    try {
      const res = await fetch(
        `${apiBase}/applications/documents/${docId}/download`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("View failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
    } catch (e: any) {
      toast.error(e.message || "View failed");
    }
  };

  const StatusBadge = ({ status }: { status: string }) => {
    const map: Record<string, { bg: string; color: string }> = {
      pending: { bg: "rgba(237,191,155,.16)", color: "#EDBF9B" },
      submitted: { bg: "rgba(253,123,65,.16)", color: "#FD7B41" },
      approved: { bg: "rgba(88,184,132,.16)", color: "#58B884" },
      rejected: { bg: "rgba(255,86,48,.15)", color: "#ff5630" },
    };
    const cfg = map[status] || {
      bg: "rgba(99,115,129,.15)",
      color: "#637381",
    };
    return (
      <span
        className="px-2.5 py-0.5 text-xs font-semibold rounded-full inline-block"
        style={{ backgroundColor: cfg.bg, color: cfg.color }}
      >
        {status}
      </span>
    );
  };

  return (
    <div className="admin-shell" style={{ minHeight: "100vh" }}>
      <Toaster position="top-center" reverseOrder={false} />
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-5">
        {/* Back + status */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-lg transition-colors"
            style={{
              border: "1px solid var(--adm-border)",
              color: "var(--adm-text-muted)",
              borderRadius: 8,
              backgroundColor: "transparent",
              cursor: "pointer",
            }}
          >
            <i className="fi fi-rr-arrow-left text-xs" /> Back to Applications
          </button>
          {app && <StatusBadge status={app.status} />}
        </div>

        {loading && (
          <p className="text-sm" style={{ color: "var(--adm-text-muted)" }}>
            Loading…
          </p>
        )}
        {error && (
          <p className="text-sm" style={{ color: "#ff5630" }}>
            {error}
          </p>
        )}

        {app && (
          <>
            {/* Info card */}
            <section
              className="rounded-2xl overflow-hidden"
              style={{
                backgroundColor: "var(--adm-surface)",
                boxShadow: "var(--adm-shadow-card)",
              }}
            >
              <div
                className="px-6 py-4"
                style={{ borderBottom: "1px solid var(--adm-border)" }}
              >
                <h1
                  className="text-base font-semibold"
                  style={{ color: "var(--adm-text)" }}
                >
                  Application{" "}
                  <span
                    className="font-mono text-xs"
                    style={{ color: "var(--adm-text-muted)" }}
                  >
                    #{app._id}
                  </span>
                </h1>
                <p
                  className="text-sm mt-0.5"
                  style={{ color: "var(--adm-text-muted)" }}
                >
                  {app.title || "Internship Application"}
                </p>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
                {[
                  {
                    label: "Student",
                    value: `${app.studentId?.name || "—"} (${app.studentId?.email || "—"})`,
                  },
                  {
                    label: "University",
                    value: app.universityId?.name || "—",
                  },
                  {
                    label: "Department",
                    value: app.department || "—",
                  },
                ].map((row) => (
                  <div key={row.label}>
                    <p
                      className="text-xs font-medium mb-0.5"
                      style={{ color: "var(--adm-text-muted)" }}
                    >
                      {row.label}
                    </p>
                    <p
                      className="font-medium"
                      style={{ color: "var(--adm-text)" }}
                    >
                      {row.value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Documents */}
            <section
              className="rounded-2xl overflow-hidden"
              style={{
                backgroundColor: "var(--adm-surface)",
                boxShadow: "var(--adm-shadow-card)",
              }}
            >
              <div
                className="px-6 py-4"
                style={{ borderBottom: "1px solid var(--adm-border)" }}
              >
                <h2
                  className="text-base font-semibold"
                  style={{ color: "var(--adm-text)" }}
                >
                  Documents
                </h2>
              </div>
              <div className="p-6">
                {docs.length === 0 && (
                  <p
                    className="text-sm text-center py-6"
                    style={{ color: "var(--adm-text-muted)" }}
                  >
                    No documents uploaded.
                  </p>
                )}
                {docs.length > 0 && (
                  <ul className="space-y-2">
                    {docs.map((d: any) => (
                      <li
                        key={d._id}
                        className="flex items-center justify-between gap-3 rounded-lg p-3 transition-colors"
                        style={{
                          border: "1px solid var(--adm-border)",
                          borderRadius: 8,
                        }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <i
                            className="fi fi-rr-file text-base flex-shrink-0"
                            style={{ color: "var(--adm-text-muted)" }}
                          />
                          <div className="min-w-0">
                            <p
                              className="text-sm font-medium truncate"
                              style={{ color: "var(--adm-text)" }}
                            >
                              {d.filename}
                            </p>
                            <p
                              className="text-xs"
                              style={{ color: "var(--adm-text-muted)" }}
                            >
                              {d.mimeType || ""}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            onClick={() => viewDoc(d._id)}
                            className="text-xs font-medium px-3 py-1.5 rounded-lg"
                            style={{
                              border: "1px solid var(--adm-border)",
                              color: "var(--adm-text-muted)",
                              borderRadius: 6,
                              backgroundColor: "transparent",
                              cursor: "pointer",
                            }}
                          >
                            View
                          </button>
                          <button
                            onClick={() => downloadDoc(d._id, d.filename)}
                            className="text-xs font-medium px-3 py-1.5 rounded-lg"
                            style={{
                              backgroundColor: "var(--adm-accent)",
                              color: "#202225",
                              borderRadius: 6,
                              border: "none",
                              cursor: "pointer",
                            }}
                          >
                            Download
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            {/* Decision */}
            <section
              className="rounded-2xl overflow-hidden"
              style={{
                backgroundColor: "var(--adm-surface)",
                boxShadow: "var(--adm-shadow-card)",
              }}
            >
              <div
                className="px-6 py-4"
                style={{ borderBottom: "1px solid var(--adm-border)" }}
              >
                <h2
                  className="text-base font-semibold"
                  style={{ color: "var(--adm-text)" }}
                >
                  Decision
                </h2>
              </div>
              <div className="p-6 space-y-4">
                <textarea
                  placeholder="Reason for your decision (optional for approval)…"
                  className="w-full text-sm p-3 outline-none resize-none"
                  style={{
                    backgroundColor: "var(--adm-bg)",
                    border: "1px solid var(--adm-border)",
                    color: "var(--adm-text)",
                    borderRadius: 8,
                  }}
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />

                {successMessage && (
                  <div
                    className="p-3 rounded-lg text-sm"
                    style={{
                      backgroundColor: "rgba(88,184,132,.12)",
                      border: "1px solid rgba(88,184,132,.3)",
                      color: "var(--adm-green)",
                    }}
                  >
                    {successMessage}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3">
                  <button
                    onClick={() => decide("request_more_docs")}
                    className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg"
                    style={{
                      border: "1px solid var(--adm-border)",
                      color: "var(--adm-text-muted)",
                      borderRadius: 8,
                      backgroundColor: "transparent",
                      cursor: "pointer",
                    }}
                  >
                    <i className="fi fi-rr-document text-sm" /> Request More
                    Docs
                  </button>
                  <button
                    onClick={() => decide("reject")}
                    className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg"
                    style={{
                      backgroundColor: "rgba(255,86,48,.2)",
                      color: "#ff5630",
                      border: "1px solid rgba(255,86,48,.3)",
                      borderRadius: 8,
                      cursor: "pointer",
                    }}
                  >
                    <i className="fi fi-rr-ban text-sm" /> Reject
                  </button>
                  <button
                    type="button"
                    onClick={handleApproveClick}
                    className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg"
                    style={{
                      backgroundColor: "rgba(88,184,132,.2)",
                      color: "var(--adm-green)",
                      border: "1px solid rgba(88,184,132,.3)",
                      borderRadius: 8,
                      cursor: "pointer",
                    }}
                  >
                    <i className="fi fi-rr-check text-sm" /> Approve
                  </button>
                  {signature && (
                    <button
                      onClick={signAndApprove}
                      className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg"
                      style={{
                        backgroundColor: "rgba(253,123,65,.2)",
                        color: "var(--adm-accent)",
                        border: "1px solid rgba(253,123,65,.3)",
                        borderRadius: 8,
                        cursor: "pointer",
                      }}
                    >
                      <i className="fi fi-rr-pen-nib text-sm" /> Sign &amp;
                      Approve
                    </button>
                  )}
                </div>

                {/* Approval Modal */}
                {showApprovalForm && (
                  <div
                    className="fixed inset-0 flex items-center justify-center z-50 p-4"
                    style={{ backgroundColor: "rgba(0,0,0,.7)" }}
                  >
                    <div
                      className="rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                      style={{
                        backgroundColor: "var(--adm-surface)",
                        border: "1px solid var(--adm-border)",
                        boxShadow: "var(--adm-shadow-pop)",
                      }}
                    >
                      <div
                        className="px-6 py-4 flex items-center justify-between"
                        style={{ borderBottom: "1px solid var(--adm-border)" }}
                      >
                        <h3
                          className="text-base font-semibold"
                          style={{ color: "var(--adm-text)" }}
                        >
                          Application Approval
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowApprovalForm(false)}
                          className="text-sm px-2 py-1 rounded"
                          style={{ color: "var(--adm-text-muted)" }}
                          aria-label="Close approval modal"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="p-6 space-y-5">
                        {app?.status === "pending_letter_upload" ? (
                          <div className="space-y-4">
                            <div
                              className="p-4 rounded-xl"
                              style={{
                                backgroundColor: "rgba(255,171,0,.1)",
                                border: "1px solid rgba(255,171,0,.3)",
                              }}
                            >
                              <p
                                className="font-medium text-sm"
                                style={{ color: "#EDBF9B" }}
                              >
                                Email Template Sent
                              </p>
                              <p
                                className="text-xs mt-1"
                                style={{ color: "var(--adm-text-muted)" }}
                              >
                                Check your email for the student info template.
                                Upload the completed approval letter below.
                              </p>
                            </div>

                            <div
                              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                                dragActive ? "border-[#FD7B41]" : ""
                              }`}
                              style={{
                                borderColor: dragActive
                                  ? "var(--adm-accent)"
                                  : "var(--adm-border)",
                                backgroundColor: dragActive
                                  ? "rgba(253,123,65,.06)"
                                  : "var(--adm-bg)",
                              }}
                              onDragEnter={handleDrag}
                              onDragLeave={handleDrag}
                              onDragOver={handleDrag}
                              onDrop={handleDrop}
                            >
                              <input
                                type="file"
                                accept="application/pdf,.pdf"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) setApprovalLetter(file);
                                }}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                              />
                              <p
                                className="text-sm font-medium"
                                style={{ color: "var(--adm-text)" }}
                              >
                                {approvalLetter
                                  ? approvalLetter.name
                                  : "Drop the approval letter PDF here or click to browse"}
                              </p>
                            </div>

                            <div className="flex items-center justify-end gap-3">
                              <button
                                type="button"
                                onClick={() => setShowApprovalForm(false)}
                                className="text-sm font-medium px-4 py-2 rounded-lg"
                                style={{
                                  border: "1px solid var(--adm-border)",
                                  color: "var(--adm-text-muted)",
                                  backgroundColor: "transparent",
                                  cursor: "pointer",
                                }}
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={handleLetterUpload}
                                disabled={!approvalLetter}
                                className="text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50"
                                style={{
                                  backgroundColor: "var(--adm-accent)",
                                  color: "#202225",
                                  borderRadius: 8,
                                  border: "none",
                                  cursor: "pointer",
                                }}
                              >
                                Upload Approval Letter
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <p
                              className="text-sm"
                              style={{ color: "var(--adm-text-muted)" }}
                            >
                              Approving this application sends the student
                              information template to your email so you can
                              prepare and upload the official approval letter.
                            </p>
                            <div className="flex items-center justify-end gap-3">
                              <button
                                type="button"
                                onClick={() => setShowApprovalForm(false)}
                                className="text-sm font-medium px-4 py-2 rounded-lg"
                                style={{
                                  border: "1px solid var(--adm-border)",
                                  color: "var(--adm-text-muted)",
                                  backgroundColor: "transparent",
                                  cursor: "pointer",
                                }}
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={handleInitialApproval}
                                className="text-sm font-medium px-4 py-2 rounded-lg"
                                style={{
                                  backgroundColor: "var(--adm-green)",
                                  color: "#fff",
                                  borderRadius: 8,
                                  border: "none",
                                  cursor: "pointer",
                                }}
                              >
                                Approve &amp; Send Template
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
