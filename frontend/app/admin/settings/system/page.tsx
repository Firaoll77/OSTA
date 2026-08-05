"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import AdminLayout from "@/components/AdminLayout";

export default function AdminSystemSettingsPage() {
  const [settings, setSettings] = useState({
    applications_open: true,
    application_deadline: '2025-09-30T23:59:59.999Z'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        setSettings(res.data);
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const updateSetting = async (key: string, value: any) => {
    setSaving(true);
    try {
      await api.put(`/settings/${key}`, { value });
      setSettings(prev => ({ ...prev, [key]: value }));
      setMessage('Settings updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Failed to update settings');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  const initializeSettings = async () => {
    setSaving(true);
    try {
      await api.post('/settings/init');
      setMessage('Default settings initialized!');
      setTimeout(() => setMessage(''), 3000);
      window.location.reload();
    } catch (error) {
      setMessage('Failed to initialize settings');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout 
      title="System Settings" 
      description="Control application status and system-wide settings."
    >
      {/* Message */}
      {message && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.includes('success') || message.includes('initialized')
            ? 'bg-green-50 text-green-800 border border-green-200'
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message}
        </div>
      )}

      {/* Settings Cards */}
      <div className="space-y-6">
        {/* Application Status Control */}
        <div className="rounded-xl border bg-white dark:bg-gray-800 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Application Status</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Control whether students can submit new applications</p>
            </div>
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => updateSetting('applications_open', true)}
              disabled={saving || loading}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                settings.applications_open
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-green-100'
              } ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Open
            </button>
            <button
              onClick={() => updateSetting('applications_open', false)}
              disabled={saving || loading}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                !settings.applications_open
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-red-100'
              } ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Closed
            </button>
          </div>

          <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Current Status: <span className={`font-semibold ${
                settings.applications_open ? 'text-green-600' : 'text-red-600'
              }`}>
                {loading ? 'Loading...' : (settings.applications_open ? 'Open' : 'Closed')}
              </span>
            </p>
          </div>
        </div>

        {/* Application Deadline */}
        <div className="rounded-xl border bg-white dark:bg-gray-800 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Application Deadline</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Set the final deadline for application submissions</p>
            </div>
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>

          <div className="space-y-4">
            <input
              type="datetime-local"
              value={settings.application_deadline ? new Date(settings.application_deadline).toISOString().slice(0, 16) : ''}
              onChange={(e) => {
                const newDeadline = new Date(e.target.value).toISOString();
                updateSetting('application_deadline', newDeadline);
              }}
              disabled={saving || loading}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-400 focus:border-gray-400 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />

            <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Current Deadline: <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {loading ? 'Loading...' : new Date(settings.application_deadline).toLocaleString()}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Initialize Settings */}
        <div className="rounded-xl border bg-white dark:bg-gray-800 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Initialize Default Settings</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Reset settings to default values</p>
            </div>
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>

          <button
            onClick={initializeSettings}
            disabled={saving}
            className="rounded-lg bg-gray-900 text-white px-4 py-2 text-sm font-medium hover:bg-gray-800 disabled:opacity-50 transition-colors"
          >
            {saving ? 'Initializing...' : 'Initialize Settings'}
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}
