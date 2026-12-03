"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';

export default function UploadAdditionalDocsPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [application, setApplication] = useState<any>(null);
  const [files, setFiles] = useState<{ [key: string]: File | null }>({
    cv: null,
    additional1: null,
    additional2: null,
    additional3: null
  });

  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  useEffect(() => {
    if (!token) {
      router.push('/login');
      return;
    }
    
    const fetchApplication = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${apiBase}/applications/${params.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (!res.ok) throw new Error('Failed to fetch application');
        const data = await res.json();
        setApplication(data.application);
      } catch (error: any) {
        toast.error(error.message || 'Failed to load application');
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchApplication();
  }, [params.id, token, router, apiBase]);

  const handleFileChange = (field: string, file: File | null) => {
    setFiles(prev => ({ ...prev, [field]: file }));
  };

  const handleUpload = async () => {
    const filesToUpload = Object.entries(files).filter(([_, file]) => file !== null);
    
    if (filesToUpload.length === 0) {
      toast.error('Please select at least one file to upload');
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      
      filesToUpload.forEach(([field, file]) => {
        if (file) formData.append(field, file);
      });

      const res = await fetch(`${apiBase}/applications/${params.id}/upload-additional`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to upload documents');
      }
      
      toast.success('Additional documents uploaded successfully!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload documents');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading application...</p>
        </div>
      </div>
    );
  }

  if (!application || application.status !== 'requested_more_docs') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="text-4xl mb-4">⚠️</div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600 mb-4">This application is not requesting additional documents.</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center"><i className="fi fi-rr-paperclip text-2xl text-primary" /></div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Upload Additional Documents</h1>
            <p className="text-gray-600 dark:text-gray-400">Please upload the requested additional documents for your application.</p>
          </div>

          {application.comments && application.comments.length > 0 && (
            <div className="mb-8 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <div className="text-sm font-semibold text-yellow-800 dark:text-yellow-200 mb-2">💬 Admin Request:</div>
              {application.comments.map((comment: any, index: number) => (
                <div key={index} className="text-sm text-yellow-700 dark:text-yellow-300">
                  "{comment.text}"
                </div>
              ))}
            </div>
          )}

          <div className="space-y-6">
            <FileUploadField
              label="National ID"
              field="additional1"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              description="Upload your National ID document"
            />
            
            <FileUploadField
              label="CV (Curriculum Vitae)"
              field="cv"
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
              description="Upload your updated CV"
            />
            
            <FileUploadField
              label="Letter (Optional)"
              field="additional2"
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
              description="Upload any additional letter or document if requested"
            />
            
            <FileUploadField
              label="Additional Document (Optional)"
              field="additional3"
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={handleFileChange}
              description="Upload any other document if needed"
            />
          </div>

          <div className="mt-8 flex gap-4 justify-center">
            <button
              onClick={() => router.push('/dashboard')}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {uploading ? 'Uploading...' : 'Upload Documents'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FileUploadField({ 
  label, 
  field, 
  accept, 
  onChange, 
  description 
}: { 
  label: string; 
  field: string; 
  accept: string; 
  onChange: (field: string, file: File | null) => void;
  description: string;
}) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
    onChange(field, file);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>
      <div className="flex items-center space-x-4">
        <input
          type="file"
          accept={accept}
          onChange={handleFileSelect}
          className="block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900/20 dark:file:text-blue-400"
        />
      </div>
      {selectedFile && (
        <div className="text-sm text-green-600 dark:text-green-400">
          Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
        </div>
      )}
    </div>
  );
}
