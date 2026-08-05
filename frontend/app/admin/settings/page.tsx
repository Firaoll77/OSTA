"use client";

import Link from "next/link";
import AdminLayout from "@/components/AdminLayout";

export default function AdminSettingsPage() {
  return (
    <AdminLayout 
      title="System Settings" 
      description="Configure system-wide settings and preferences."
    >
      <div className="rounded-xl border bg-white dark:bg-gray-800 p-6 shadow-sm mb-6">
        <h2 className="text-lg font-semibold mb-3 text-gray-900 dark:text-gray-100">Planned Features</h2>
        <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
          <li>• System configuration</li>
          <li>• Email templates</li>
          <li>• Notification settings</li>
          <li>• Application deadlines</li>
          <li>• Document requirements</li>
          <li>• User role management</li>
        </ul>
      </div>

      <div className="rounded-xl border bg-white dark:bg-gray-800 p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-3 text-gray-900 dark:text-gray-100">Current Configuration</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          System settings are currently managed through environment variables and database configuration.
        </p>
        <div className="mt-3">
          <Link href="/admin" className="rounded-lg bg-gray-900 text-white px-4 py-2 text-sm font-medium hover:bg-gray-800 transition-colors">
            Back to Dashboard
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
}
