"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import api from "@/lib/api";
import { getErrorMessage } from "@/lib/error-handler";
import { Application } from "@/types";
import AdminLayout from "@/components/AdminLayout";

export default function AdminApplicationsPage() {
  const searchParams = useSearchParams();
  const status = searchParams.get('status') || 'all';
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      const params: Record<string, string> = {};
      if (status && status !== 'all') {
        params.status = status;
      }
      if (debouncedSearchTerm) {
        params.search = debouncedSearchTerm;
      }
      const res = await api.get('/applications', { params });
      setApps(res.data?.applications || []);
      setError(null);
    } catch (e: any) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);

  useEffect(() => {
    load();
  }, [debouncedSearchTerm, status]);

  const downloadApprovedStudents = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) return;
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const res = await fetch(`${apiBase}/applications/approved/download`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Download failed');

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `approved_students_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      alert(e.message || 'Download failed');
    }
  };

  return (
    <AdminLayout 
      title="Applications Management" 
      description="View and manage all student applications by status."
    >
      {/* Search and Filters */}
      <div className="rounded-xl border bg-white dark:bg-gray-800 p-6 shadow-sm mb-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-4">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search by ID, name, or university..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-gray-400 focus:border-gray-400 transition-all"
            />
          </div>
          <button 
            onClick={downloadApprovedStudents}
            className="rounded-lg border border-gray-300 bg-gray-50 text-gray-700 px-4 py-2 text-sm font-medium hover:bg-gray-100 transition-colors flex items-center gap-2"
            title="Download all approved students"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Download Approved
          </button>
        </div>

        {/* Filter Tabs */}
        <nav className="flex gap-2 overflow-x-auto pb-2">
          <FilterLink label="All" href="/admin/applications" active={status === 'all'} />
          <FilterLink label="Pending" href="/admin/applications?status=submitted" active={status === 'submitted'} />
          <FilterLink label="Need Letter" href="/admin/applications?status=pending_letter_upload" active={status === 'pending_letter_upload'} />
          <FilterLink label="Approved" href="/admin/applications?status=approved" active={status === 'approved'} />
          <FilterLink label="Rejected" href="/admin/applications?status=rejected" active={status === 'rejected'} />
        </nav>
      </div>

      {loading && <div className="text-sm">Loading…</div>}
      {error && <div className="text-sm text-red-600">{error}</div>}

      {!loading && !error && (
        <>
          {/* Desktop Table View */}
          <div className="hidden lg:block rounded-xl border bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <Th>Student</Th>
                  <Th>University</Th>
                  <Th>Status</Th>
                  <Th>Submitted</Th>
                  <Th>Action</Th>
                </tr>
              </thead>
              <tbody>
                {apps.map((a) => (
                  <tr key={a._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                    <Td>
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900 dark:text-gray-100">
                          {typeof a.studentId === 'object' && a.studentId?.name ? a.studentId.name : a.studentName || 'Unknown Student'}
                        </span>
                        <p className="text-sm text-gray-500 font-mono">{typeof a.studentId === 'object' && a.studentId?.studentId ? a.studentId.studentId : 'N/A'}</p>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {typeof a.studentId === 'object' && a.studentId?.email ? a.studentId.email : ''}
                        </span>
                      </div>
                    </Td>
                    <Td>
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900 dark:text-gray-100">
                          {typeof a.universityId === 'object' && a.universityId?.name ? a.universityId.name : a.universityName || 'Unknown University'}
                        </span>
                        {typeof a.universityId === 'object' && a.universityId?.code && (
                          <span className="inline-block mt-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded text-xs font-mono">
                            {a.universityId.code}
                          </span>
                        )}
                      </div>
                    </Td>
                    <Td>
                      <StatusBadge status={a.status} />
                    </Td>
                    <Td>
                      {a.createdAt ? new Date(a.createdAt).toLocaleDateString() : 'N/A'}
                    </Td>
                    <Td>
                      <Link
                        href={`/admin/applications/${a._id}`}
                        className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                      >
                        View
                      </Link>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
            {apps.length === 0 && (
              <div className="p-8 text-center text-gray-500">No applications found</div>
            )}
          </div>

          {/* Mobile Card View */}
          <div className="lg:hidden space-y-4">
            {apps.map((a) => (
              <div key={a._id} className="rounded-xl border bg-white dark:bg-gray-800 p-4 shadow-sm">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-gray-100">
                      {typeof a.studentId === 'object' && a.studentId?.name ? a.studentId.name : a.studentName || 'Unknown Student'}
                    </div>
                    <div className="text-sm text-gray-500">{typeof a.studentId === 'object' && a.studentId?.studentId ? a.studentId.studentId : 'N/A'}</div>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">University:</span>
                    <span className="text-gray-900 dark:text-gray-100">{typeof a.universityId === 'object' && a.universityId?.name ? a.universityId.name : a.universityName || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Submitted:</span>
                    <span className="text-gray-900 dark:text-gray-100">
                      {a.createdAt ? new Date(a.createdAt).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <Link
                    href={`/admin/applications/${a._id}`}
                    className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            ))}
            {apps.length === 0 && (
              <div className="p-8 text-center text-gray-500">No applications found</div>
            )}
          </div>
        </>
      )}
    </AdminLayout>
  );
}

function FilterLink({ label, href, active }: { label: string; href: string; active: boolean }) {
  return (
    <Link
      href={href}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
        active
          ? 'bg-gray-900 text-white'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
      }`}
    >
      {label}
    </Link>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
      {children}
    </th>
  );
}

function Td({ children }: { children: React.ReactNode }) {
  return (
    <td className="px-4 py-4 text-gray-900 dark:text-gray-100 border-t border-gray-200 dark:border-gray-700">
      {children}
    </td>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    submitted: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    pending_letter_upload: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
    approved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  };

  const label: Record<string, string> = {
    submitted: 'Pending',
    pending_letter_upload: 'Need Letter',
    approved: 'Approved',
    rejected: 'Rejected',
  };

  const style = styles[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  const labelText = label[status] || status;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${style}`}>
      {labelText}
    </span>
  );
}
