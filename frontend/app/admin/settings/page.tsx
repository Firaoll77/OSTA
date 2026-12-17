"use client";

import Link from "next/link";
import AdminLayout from "@/components/AdminLayout";

export default function AdminSettingsPage() {
  return (
    <AdminLayout 
      title="System Settings" 
      description="Configure system-wide settings and preferences."
    >
      <div className="rounded-2xl p-5 mb-6" style={{ backgroundColor: "var(--adm-surface)", boxShadow: "var(--adm-shadow-card)" }}>
        <h2 className="text-lg font-semibold mb-3" style={{ color: "var(--adm-text)" }}>Planned Features</h2>
        <ul className="space-y-2 text-sm" style={{ color: "var(--adm-text-muted)" }}>
          <li>• System configuration</li>
          <li>• Email templates</li>
          <li>• Notification settings</li>
          <li>• Application deadlines</li>
          <li>• Document requirements</li>
          <li>• User role management</li>
        </ul>
      </div>

      <div className="rounded-2xl p-5" style={{ backgroundColor: "var(--adm-surface)", boxShadow: "var(--adm-shadow-card)" }}>
        <h2 className="text-lg font-semibold mb-3" style={{ color: "var(--adm-text)" }}>Current Configuration</h2>
        <p className="text-sm" style={{ color: "var(--adm-text-muted)" }}>
          System settings are currently managed through environment variables and database configuration.
        </p>
        <div className="mt-3">
          <Link href="/admin" className="inline-block rounded-lg px-4 py-2 text-sm font-medium transition-colors" style={{ backgroundColor: "var(--adm-accent)", color: "#202225" }}>
            Back to Dashboard
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
}
