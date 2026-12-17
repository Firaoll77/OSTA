/**
 * Centralized TypeScript type definitions
 */

// User types
export interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: 'student' | 'admin' | 'osta';
  universityId?: string | null;
  universityCode?: string | null;
  universityName?: string;
  studentId?: string;
  department?: string;
  phone?: string;
  authProvider?: 'local' | 'google';
  hasPassword?: boolean;
  active?: boolean;
  createdAt?: string;
}

// Application types
export interface Application {
  _id: string;
  status: 'draft' | 'submitted' | 'under_review' | 'requested_more_docs' | 'approved' | 'rejected' | 'pending_letter_upload' | 'completed';
  studentId: string | { _id: string; name: string; studentId: string; email: string };
  studentName?: string;
  universityId: string | { _id: string; name: string; code: string };
  universityName?: string;
  fieldId?: string;
  fieldName?: string;
  submittedAt?: string;
  createdAt?: string;
  reviewedAt?: string;
  approvalLetterPath?: string;
  letterUploadRequired?: boolean;
  comments?: ApplicationComment[];
  documents?: Document[];
  pdfRecords?: Array<{ issuedAt?: string; hash?: string }>;
}

export interface ApplicationComment {
  by: string;
  text: string;
  at: string;
}

// Document types
export interface Document {
  _id: string;
  filename: string;
  mimeType?: string;
  size?: number;
  uploadedAt?: string;
}

// Field types
export interface Field {
  _id: string;
  name: string;
  description?: string;
  quota: number;
  assignedCount?: number;
  startDate?: string;
  active: boolean;
  createdAt?: string;
}

// University types
export interface University {
  _id: string;
  name: string;
  code: string;
  contactEmail?: string;
  contactPhone?: string;
  verified: boolean;
  createdAt: string;
}

// Notification types
export interface Notification {
  _id: string;
  type: string;
  title: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  action?: { label: string; url: string };
  related?: { applicationId?: string };
  priority: 'low' | 'normal' | 'high';
  createdAt: string;
}

// Message types
export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead?: boolean;
  createdAt: string;
}

// Stats types
export interface AdminStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  byStatus: {
    draft: number;
    submitted: number;
    approved: number;
    rejected: number;
    pending_letter_upload: number;
    completed: number;
  };
}

// Activity types
export interface Activity {
  id: string;
  type: 'application_approved' | 'application_submitted' | 'field_created' | 'user_registered' | 'system_update';
  description: string;
  timestamp: string;
  userId?: string;
  relatedId?: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Form types
export interface FormData {
  [key: string]: any;
}

// Settings types
export interface SystemSettings {
  applications_open: boolean;
  application_deadline: string;
  maintenance_mode?: boolean;
  announcement?: string;
}
