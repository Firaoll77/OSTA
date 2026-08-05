"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";

export default function AdminApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;

  const apiBase = useMemo(() => process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000', []);
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [app, setApp] = useState<any>(null);
  const [docs, setDocs] = useState<Array<any>>([]);
  const [comment, setComment] = useState('');
  const [signature, setSignature] = useState<any>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [showApprovalForm, setShowApprovalForm] = useState(false);
  const [approvalLetter, setApprovalLetter] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const load = async () => {
    if (!token || !id) return;
    try {
      setLoading(true);
      const res = await fetch(`${apiBase}/applications/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load application');
      setApp(json.application);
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

  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    const fetchSignature = async () => {
      if (!token) return;
      try {
        const res = await fetch(`${apiBase}/signatures/current`, { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) {
          const json = await res.json();
          setSignature(json.signature);
        }
      } catch (e) {
        console.error('Failed to fetch signature', e);
      }
    };
    fetchSignature();
  }, [token, apiBase]);

  const handleApproveClick = () => {
    console.log('Approve clicked, current status:', app?.status);
    setShowApprovalForm(true);
  };

  const decide = async (action: 'approve'|'reject'|'request_more_docs') => {

    if (!token || !id) return;
    try {
      const res = await fetch(`${apiBase}/applications/${id}/decision`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ action, comment }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Decision failed');
      // Show inline success message based on action
      if (action === 'reject') {
        setSuccessMessage('❌ Application rejected.');
      } else if (action === 'request_more_docs') {
        setSuccessMessage('📄 Request for more documents sent to student.');
      }
      
      // Clear success message after 5 seconds
      setTimeout(() => setSuccessMessage(''), 5000);
      
      await load();
    } catch (e: any) {
      toast.error(e.message || 'Failed to process decision');
    }
  };

  const handleInitialApproval = async () => {
    if (!token || !id) return;
    
    try {
      const res = await fetch(`${apiBase}/applications/${id}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          comment
        })
      });
      
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Approval failed');
      
      setSuccessMessage('✅ Approval email sent! Please check your email for student info template.');
      setShowApprovalForm(false);
      
      // Clear success message after 5 seconds
      setTimeout(() => setSuccessMessage(''), 5000);
      
      await load(); // Reload application data
    } catch (e: any) {
      toast.error(e.message || 'Failed to approve application');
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
      if (droppedFile.type === 'application/pdf') {
        setApprovalLetter(droppedFile);
      } else {
        toast.error('Please upload a PDF file only');
      }
    }
  };

  const handleLetterUpload = async () => {
    if (!token || !id) return;
    
    if (!approvalLetter) {
      toast.error('Please upload an approval letter PDF');
      return;
    }
    
    try {
      const formData = new FormData();
      formData.append('approvalLetter', approvalLetter);
      
      const res = await fetch(`${apiBase}/applications/${id}/upload-letter`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });
      
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Upload failed');
      
      setSuccessMessage('✅ Letter uploaded successfully! Student has been notified.');
      setApprovalLetter(null);
      
      // Clear success message after 5 seconds
      setTimeout(() => setSuccessMessage(''), 5000);
      
      await load(); // Reload application data
    } catch (e: any) {
      toast.error(e.message || 'Failed to upload letter');
    }
  };


  const signAndApprove = async () => {
    if (!token || !id || !signature) {
      toast.error('No signature uploaded or user not authenticated.');
      return;
    }

    try {
      const res = await fetch(`${apiBase}/signatures/sign/${id}`, { 
        method: 'POST', 
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ comment })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to sign and approve');
      setSuccessMessage('✅ Application signed and approved successfully!');
      setTimeout(() => setSuccessMessage(''), 5000);
      await load(); // Reload application data
    } catch (e: any) {
      toast.error(e.message || 'Failed to sign and approve');
    }
  };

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
      toast.error(e.message || 'Download failed');
    }
  };

  const viewDoc = async (docId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${apiBase}/applications/documents/${docId}/download`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('View failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (e: any) {
      toast.error(e.message || 'View failed');
    }
  };

  const StatusBadge = ({ status }: { status: string }) => {
    const baseClasses = 'px-2.5 py-0.5 text-xs font-semibold rounded-full inline-block';
    const statusMap: { [key: string]: string } = {
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
      submitted: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
      approved: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
      rejected: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    };
    return <span className={`${baseClasses} ${statusMap[status] || 'bg-gray-100 text-gray-800'}`}>{status}</span>;
  };

  console.log('Component render - showApprovalForm:', showApprovalForm);

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
    <Toaster />
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <button onClick={()=>router.back()} className="flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-700 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
          Back to Applications
        </button>
        {app && <StatusBadge status={app.status} />}
      </div>

      {loading && <div className="text-sm">Loading…</div>}
      {error && <div className="text-sm text-red-600">{error}</div>}

      {app && (
        <>
          <section className="bg-white dark:bg-gray-800/50 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">Application <span className="font-mono text-gray-600 dark:text-gray-400">#{app._id}</span></h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{app.title || 'Internship Application'}</p>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
              <div className="space-y-1">
                <div className="text-gray-500 dark:text-gray-400">Student</div>
                <div className="font-semibold text-gray-800 dark:text-gray-100">{app.studentId?.name || '—'} ({app.studentId?.email || '—'})</div>
              </div>
              <div className="space-y-1">
                <div className="text-gray-500 dark:text-gray-400">University</div>
                <div className="font-semibold text-gray-800 dark:text-gray-100">{app.universityId?.name || '—'}</div>
              </div>
              <div className="space-y-1">
                <div className="text-gray-500 dark:text-gray-400">Department</div>
                <div className="font-semibold text-gray-800 dark:text-gray-100">{app.department || '—'}</div>
              </div>
            </div>
          </section>

          <section className="bg-white dark:bg-gray-800/50 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6">
              <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4">Documents</h2>
              {docs.length === 0 && <div className="text-center py-8 text-gray-500 dark:text-gray-400">No documents uploaded.</div>}
              {docs.length > 0 && (
                <ul className="space-y-3">
                  {docs.map((d:any) => (
                    <li key={d._id} className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 dark:border-gray-700 p-3 hover:bg-gray-50 dark:hover:bg-gray-900/40 transition-colors">
                      <div className="truncate flex items-center gap-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        <div>
                          <div className="font-semibold text-gray-800 dark:text-gray-100 truncate">{d.filename}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{d.mimeType || ''}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button onClick={() => viewDoc(d._id)} className="rounded-md bg-white dark:bg-gray-700/80 border border-gray-300 dark:border-gray-600 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">View</button>
                        <button onClick={() => downloadDoc(d._id, d.filename)} className="rounded-md bg-blue-600 text-white px-3 py-1.5 text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm">Download</button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="bg-white dark:bg-gray-800/50 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6">
              <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4">Decision</h2>
              <textarea
                placeholder="Provide a reason for your decision (optional for approval)"
                className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 p-3 text-sm focus:ring-blue-500 focus:border-blue-500 transition"
                rows={4}
                value={comment}
                onChange={e=>setComment(e.target.value)}
              />
              {successMessage && (
                <div className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-200 text-sm font-medium">
                  {successMessage}
                </div>
              )}
              <div className="flex flex-wrap items-center justify-end gap-3 mt-4">
                <button onClick={()=>decide('request_more_docs')} className="rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">📄 Request More Docs</button>
                <button onClick={()=>decide('reject')} className="rounded-lg bg-red-600 text-white px-4 py-2 text-sm font-semibold hover:bg-red-700 transition-colors shadow-sm">❌ Reject</button>
                <button 
                  type="button"
                  onClick={handleApproveClick} 
                  className="rounded-lg bg-green-600 text-white px-4 py-2 text-sm font-semibold hover:bg-green-700 transition-colors shadow-sm"
                >
                  ✅ Approve
                </button>
                {signature && <button onClick={signAndApprove} className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm">✍️ Sign & Approve</button>}
              </div>


              {/* Approval Form Modal - Force render */}
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" style={{ display: showApprovalForm ? 'flex' : 'none' }}>
                  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">✅ Application Approval</h3>
                      
                      <div className="space-y-4">
                        {app?.status === 'pending_letter_upload' ? (
                          <div>
                            <div className="mb-4 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-lg">📧</span>
                                <p className="font-medium text-yellow-800">Email Template Sent</p>
                              </div>
                              <p className="text-sm text-yellow-700">
                                Check your email for the student information template. Upload the completed approval letter below.
                              </p>
                            </div>
                            
                            {/* Drag and Drop Area */}
                            <div
                              className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all duration-200 ${
                                dragActive
                                  ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20 scale-105'
                                  : approvalLetter
                                  ? 'border-green-400 bg-green-50 dark:bg-green-900/20'
                                  : 'border-gray-300 dark:border-gray-600 hover:border-blue-300 hover:bg-blue-50/50 dark:hover:bg-blue-900/10'
                              }`}
                              onDragEnter={handleDrag}
                              onDragLeave={handleDrag}
                              onDragOver={handleDrag}
                              onDrop={handleDrop}
                            >
                              <input
                                type="file"
                                accept=".pdf"
                                onChange={(e) => setApprovalLetter(e.target.files?.[0] || null)}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                id="approval-letter-upload"
                              />
                              
                              {approvalLetter ? (
                                <div className="space-y-3">
                                  <div className="w-12 h-12 mx-auto bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center text-xl">
                                    📄
                                  </div>
                                  <div>
                                    <p className="font-semibold text-green-700 dark:text-green-400">
                                      ✅ File Selected
                                    </p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                      {approvalLetter.name}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                                      {(approvalLetter.size / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                  </div>
                                  <button
                                    onClick={() => setApprovalLetter(null)}
                                    className="text-xs text-blue-600 hover:text-blue-700 underline"
                                  >
                                    Choose different file
                                  </button>
                                </div>
                              ) : (
                                <div className="space-y-3">
                                  <div className="w-12 h-12 mx-auto bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/30 dark:to-blue-800/30 rounded-xl flex items-center justify-center text-xl">
                                    {dragActive ? '⬇️' : '📁'}
                                  </div>
                                  <div>
                                    <p className="font-semibold text-gray-700 dark:text-gray-300">
                                      {dragActive ? 'Drop your PDF here' : 'Drag & drop your PDF'}
                                    </p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                      or <label htmlFor="approval-letter-upload" className="text-blue-600 hover:text-blue-700 cursor-pointer font-medium underline">browse files</label>
                                    </p>
                                  </div>
                                  <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                                    <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                                    PDF files only, max 10MB
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                            <h4 className="font-medium text-green-800 mb-2">Step 1: Send Student Info Template</h4>
                            <p className="text-sm text-green-700">
                              Click "Approve & Send Template" to receive an email with all student information needed to create the approval letter.
                            </p>
                          </div>
                        )}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Admin Comment (Optional)</label>
                          <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Add a message for the student..."
                            className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 p-3 text-sm focus:ring-blue-500 focus:border-blue-500"
                            rows={3}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button
                          onClick={() => setShowApprovalForm(false)}
                          className="rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          Cancel
                        </button>
                        {app?.status === 'pending_letter_upload' ? (
                          <button
                            onClick={handleLetterUpload}
                            disabled={!approvalLetter}
                            className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-sm"
                          >
                            📤 Upload Letter & Notify Student
                          </button>
                        ) : (
                          <button
                            onClick={handleInitialApproval}
                            className="rounded-lg bg-green-600 text-white px-4 py-2 text-sm font-semibold hover:bg-green-700 transition-colors shadow-sm"
                          >
                            ✅ Approve & Send Template
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
            </div>
          </section>
        </>
      )}
    </div>
    </div>
    </main>
  );
}
