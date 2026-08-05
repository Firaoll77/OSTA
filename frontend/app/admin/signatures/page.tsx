'use client';

import { useState, useEffect } from 'react';
import { toast, Toaster } from 'react-hot-toast';
import AdminLayout from '@/components/AdminLayout';

interface Signature {
  id: string;
  type: 'image' | 'pdf';
  originalName: string;
  createdAt: string;
}

export default function AdminSignaturePage() {
  const [signature, setSignature] = useState<Signature | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    loadCurrentSignature();
  }, []);

  const loadCurrentSignature = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/signatures/current', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSignature(data.signature);
      }
    } catch (error) {
      console.error('Error loading signature:', error);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only PNG, JPEG, and PDF files are allowed');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('signature', file);

      const token = localStorage.getItem('token');
      const response = await fetch('/api/signatures/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Upload failed');

      setSignature(data.signature);
      toast.success('Signature uploaded successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload signature');
    } finally {
      setIsUploading(false);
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
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  return (
    <AdminLayout 
      title="Digital Signature Management" 
      description="Upload and manage your digital signature for signing student documents"
    >
      <Toaster position="top-center" reverseOrder={false} />

      {/* Current Signature Display */}
      {signature && (
        <div className="mb-8 p-6 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-green-800 dark:text-green-200">
                Active Signature
              </h3>
              <p className="text-green-600 dark:text-green-400 text-sm">
                Ready to sign documents
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700 dark:text-gray-300">File Name:</span>
                <p className="text-gray-600 dark:text-gray-400">{signature.originalName}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700 dark:text-gray-300">Type:</span>
                <p className="text-gray-600 dark:text-gray-400 capitalize">{signature.type}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700 dark:text-gray-300">Uploaded:</span>
                <p className="text-gray-600 dark:text-gray-400">
                  {new Date(signature.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Area */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          {signature ? 'Replace Signature' : 'Upload Your Signature'}
        </h2>

        <div
          className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
            dragActive
              ? 'border-gray-900 bg-gray-50 dark:bg-gray-700'
              : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept=".png,.jpg,.jpeg,.pdf"
            onChange={handleInputChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={isUploading}
          />

          <div className="space-y-4">
            <div>
              {isUploading ? (
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
              ) : (
                <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              )}
            </div>

            <div>
              <p className="text-lg font-medium text-gray-900 dark:text-white">
                {isUploading ? 'Uploading...' : 'Drop your signature file here'}
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                or click to browse files
              </p>
            </div>

            <div className="text-sm text-gray-500 dark:text-gray-400">
              <p>Supported formats: PNG, JPEG, PDF</p>
              <p>Maximum size: 5MB</p>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6 border border-gray-200 dark:border-gray-600">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
          Signature Guidelines
        </h3>
        <div className="space-y-2 text-gray-700 dark:text-gray-300">
          <p>• <strong>Image signatures:</strong> Use PNG or JPEG with transparent background for best results</p>
          <p>• <strong>PDF signatures:</strong> Upload a PDF containing your signature for official documents</p>
          <p>• <strong>Quality:</strong> Ensure your signature is clear and high-resolution</p>
          <p>• <strong>Security:</strong> Only you can upload and manage your signature</p>
          <p>• <strong>Usage:</strong> Your signature will be applied to student university letters when approving applications</p>
        </div>
      </div>
    </AdminLayout>
  );
}
