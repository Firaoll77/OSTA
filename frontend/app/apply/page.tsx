"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLanguage } from "../../lib/language-context";

type University = { _id: string; name: string };

type Step = 1 | 2 | 3 | 4; // 4 = confirmation

const UNIVERSITY_OPTIONS = [
  "Adama University",
  "Addis Ababa University",
  "Addis Ababa Science and Technology University",
  "Adigrat University",
  "Aksum University",
  "Ambo University College",
  "Arba Minch University",
  "Asosa University",
  "Bahir Dar University",
  "Bule Hora University",
  "Debre Birhan University",
  "Debre Markos University",
  "Debre Tabor University",
  "Dilla University",
  "Dire Dawa University",
  "Gonder University",
  "Haramaya University",
  "Hawassa (Debub) University",
  "Jijiga University",
  "Jimma University",
  "Mada Walabu University",
  "Metu University",
  "Mizan Tepi University",
  "Semera University",
  "Wachamo University",
  "Welkite University",
  "Wolaita Sodo University",
  "Woldiya University",
  "Wollega University",
  "Wollo University",
  "other"
] as const;

export default function ApplyPage() {
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const apiBase = useMemo(() => process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000", []);
  const token = useMemo(() => (typeof window !== 'undefined' ? localStorage.getItem('token') : null), []);

  // Step 1: personal info (some are for UI only; backend stores only a subset)
  const [fullName, setFullName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [universities, setUniversities] = useState<University[]>([]);
  const [universityId, setUniversityId] = useState("");
  const [selectedUniversity, setSelectedUniversity] = useState<string>("");
  const [universityOther, setUniversityOther] = useState<string>("");
  const [department, setDepartment] = useState("");
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);

  // Application record
  const [applicationId, setApplicationId] = useState<string | null>(null);

  // Step 2: documents
  const [docStudentId, setDocStudentId] = useState<File | null>(null);
    const [docUniversityLetter, setDocUniversityLetter] = useState<File | null>(null);
  const [docCV, setDocCV] = useState<File | null>(null);
  
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    // Pre-fill email/name/university from localStorage user if present
    try {
      const uStr = localStorage.getItem('user');
      if (uStr) {
        const u = JSON.parse(uStr);
        if (u?.name) setFullName(u.name);
        if (u?.email) setEmail(u.email);
        if (u?.universityId) setUniversityId(u.universityId);
      }
    } catch {}
  }, []);

  useEffect(() => {
    // Load universities (dev-only endpoint is available when NODE_ENV !== 'production')
    const loadUnis = async () => {
      try {
        const res = await fetch(`${apiBase}/internal/universities`);
        if (!res.ok) return; // non-fatal in prod
        const json = await res.json();
        setUniversities(json.universities || []);
      } catch {}
    };
    loadUnis();
  }, [apiBase]);

  const validateAndProceed = () => {
    const errors: Record<string, string> = {};
    if (!fullName.trim()) errors.fullName = 'Full name is required.';
    if (!studentId.trim()) errors.studentId = 'Student ID is required.';
    else if (!/^[a-zA-Z0-9/-]{3,20}$/.test(studentId)) errors.studentId = 'Student ID must be 3-20 alphanumeric characters, hyphens, or forward slashes.';
    if (!email) errors.email = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Email address is invalid.';
    if (!phone.trim()) errors.phone = 'Phone number is required.';
    else if (!/^(\+251|0)[79]\d{8}$/.test(phone)) errors.phone = 'Please enter a valid Ethiopian phone number';
    const selName = selectedUniversity === 'other' ? universityOther.trim() : selectedUniversity;
    if (!selName) errors.university = 'Please select or enter your university.';
    if (!department.trim()) errors.department = 'Department is required.';

    setFormErrors(errors);
    if (Object.keys(errors).length === 0) {
      handleCreateDraft();
    }
  };

  const validateDocuments = () => {
    if (!docStudentId) {
      setError("Student ID Card is required. Please upload your Student ID Card.");
      return;
    }
    if (!docUniversityLetter) {
      setError("University Letter is required. Please upload your University Letter.");
      return;
    }
    setError(null);
    setStep(3);
  };

  const handleCreateDraft = async () => {
    if (!token) return setError("Not authenticated. Please login.");
    const selName = selectedUniversity === 'other' ? universityOther.trim() : selectedUniversity;
    
    // Try to find existing university, or create new one if not found
    let universityToUse = universities.find(u => u.name.toLowerCase() === selName.toLowerCase());
    
    if (!universityToUse) {
      // Create new university like in registration
      try {
        const createRes = await fetch(`${apiBase}/internal/universities`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ name: selName })
        });
        
        if (createRes.ok) {
          const createJson = await createRes.json();
          universityToUse = createJson.university;
        } else {
          // Get user's registered university name for better error message
          const userStr = localStorage.getItem('user');
          let registeredUniversityName = '';
          if (userStr) {
            try {
              const user = JSON.parse(userStr);
              const userUniversity = universities.find(u => u._id === user.universityId);
              registeredUniversityName = userUniversity ? userUniversity.name : '';
            } catch {}
          }
          
          const errorMessage = registeredUniversityName 
            ? `University does not match your registration form. You are registered with ${registeredUniversityName}. Please select the same university you registered with.`
            : "University does not match your registration form. Please select the same university you registered with.";
          
          return setError(errorMessage);
        }
      } catch {
        // Get user's registered university name for better error message
        const userStr = localStorage.getItem('user');
        let registeredUniversityName = '';
        if (userStr) {
          try {
            const user = JSON.parse(userStr);
            const userUniversity = universities.find(u => u._id === user.universityId);
            registeredUniversityName = userUniversity ? userUniversity.name : '';
          } catch {}
        }
        
        const errorMessage = registeredUniversityName 
          ? `University does not match your registration form. You are registered with ${registeredUniversityName}. Please select the same university you registered with.`
          : "University does not match your registration form. Please select the same university you registered with.";
        
        return setError(errorMessage);
      }
    }

    if (!universityToUse) {
      // Get user's registered university name for better error message
      const userStr = localStorage.getItem('user');
      let registeredUniversityName = '';
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          const userUniversity = universities.find(u => u._id === user.universityId);
          registeredUniversityName = userUniversity ? userUniversity.name : '';
        } catch {}
      }
      
      const errorMessage = registeredUniversityName 
        ? `University does not match your registration form. You are registered with ${registeredUniversityName}. Please select the same university you registered with.`
        : "University does not match your registration form. Please select the same university you registered with.";
      
      return setError(errorMessage);
    }

    setError(null);
    setLoading(true);
    try {
      const body = {
        universityId: universityToUse._id,
        department,
        title: "Internship Application",
      };
      const res = await fetch(`${apiBase}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to create application');
      setApplicationId(json.application?._id);
      setStep(2);
    } catch (e: any) {
      setError(e.message || 'Failed to create application');
    } finally {
      setLoading(false);
    }
  };

  async function uploadOne(file: File, label: string) {
    if (!applicationId) throw new Error('Missing application id');
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(`${apiBase}/applications/${applicationId}/documents`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Failed to upload ${label}: ${txt}`);
    }
  }

  const downloadSummary = () => {
    const selName = selectedUniversity === 'other' ? universityOther.trim() : selectedUniversity;
    const summaryData = {
      applicationId: applicationId,
      personalInfo: {
        fullName,
        studentId,
        email,
        phone,
        university: selName,
        department
      },
      documents: [
        docStudentId && { name: docStudentId.name, type: 'Student ID' },
        docUniversityLetter && { name: docUniversityLetter.name, type: 'University Letter' },
        docCV && { name: docCV.name, type: 'CV' }
      ].filter(Boolean),
      submissionDate: new Date().toLocaleDateString(),
      status: 'Submitted'
    };

    const summaryText = `
INTERNSHIP APPLICATION SUMMARY
==============================

Application ID: ${summaryData.applicationId || 'Pending'}
Submission Date: ${summaryData.submissionDate}
Status: ${summaryData.status}

PERSONAL INFORMATION
--------------------
Full Name: ${summaryData.personalInfo.fullName}
Student ID: ${summaryData.personalInfo.studentId}
Email: ${summaryData.personalInfo.email}
Phone: ${summaryData.personalInfo.phone}
University: ${summaryData.personalInfo.university}
Department: ${summaryData.personalInfo.department}

UPLOADED DOCUMENTS
------------------
${summaryData.documents.length > 0 
  ? summaryData.documents.map(doc => `- ${doc?.name} (${doc?.type})`).join('\n')
  : 'No documents uploaded'
}

NEXT STEPS
----------
1. Your application has been submitted successfully
2. An administrator will review your documents
3. You will receive a notification upon approval
4. Check your dashboard regularly for updates

For questions, contact: oromiasciencetechnology@gmail.com
Phone: +251-91836-5217

Generated on: ${new Date().toLocaleString()}
    `.trim();

    const blob = new Blob([summaryText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `internship-application-summary-${summaryData.applicationId || 'draft'}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async () => {
    if (!token) return setError("Not authenticated. Please login.");
    if (!applicationId) return setError("No application created.");
    if (!confirm) return setError("Please confirm that all information is correct.");
    setError(null);
    setLoading(true);
    try {
      // Upload documents selected (only those provided)
      const uploads: Promise<any>[] = [];
      if (docStudentId) uploads.push(uploadOne(docStudentId, 'Student ID'));
            if (docUniversityLetter) uploads.push(uploadOne(docUniversityLetter, 'University Letter'));
      if (docCV) uploads.push(uploadOne(docCV, 'CV'));
            await Promise.all(uploads);

      // Submit the application
      const res = await fetch(`${apiBase}/applications/${applicationId}/submit`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || 'Failed to submit');
      }
      setSuccess('Your application has been submitted successfully.');
      setStep(4);
    } catch (e: any) {
      setError(e.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Top bar */}
        <div className="bg-white dark:bg-gray-800/50 rounded-2xl shadow-lg px-6 py-4 mb-8 flex items-center justify-between border border-gray-200 dark:border-gray-700">
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">Apply for Internship</h1>
          <div className="flex items-center gap-4">
            <button className="relative rounded-full h-10 w-10 flex items-center justify-center text-lg text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" aria-label="Notifications">
              🔔
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500"></span>
            </button>
            <button onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href='/'; }} className="rounded-full border border-gray-300 dark:border-gray-600 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">Logout</button>
          </div>
        </div>

        {/* Progress tracker */}
        <div className="bg-white dark:bg-gray-800/50 rounded-2xl shadow-lg p-6 mb-8 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <StepItem label="Personal Info" stepNum={1} active={step===1} done={step>1} loading={loading && step === 1} />
            <div className="flex-1 h-1 bg-gray-200 dark:bg-gray-700 rounded-full mx-4" />
            <StepItem label="Documents" stepNum={2} active={step===2} done={step>2} />
            <div className="flex-1 h-1 bg-gray-200 dark:bg-gray-700 rounded-full mx-4" />
            <StepItem label="Review" stepNum={3} active={step===3} done={step>3} loading={loading && step === 3} />
          </div>
        </div>

      {error && <div className="mb-4 rounded border border-red-600 bg-red-50 text-red-700 p-3 text-sm">{error}</div>}
      {success && <div className="mb-4 rounded border border-green-600 bg-green-50 text-green-700 p-3 text-sm">{success}</div>}

      {/* Steps */}
      {step === 1 && (
        <section className="bg-white dark:bg-gray-800/50 rounded-2xl shadow-lg p-6 sm:p-8 border border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">Step 1: Personal Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Field label="Full Name" error={formErrors.fullName}>
              <input value={fullName} onChange={e=>setFullName(e.target.value)} className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" />
            </Field>
            <Field label="Student ID" error={formErrors.studentId}>
              <input value={studentId} onChange={e=>setStudentId(e.target.value)} className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" />
            </Field>
            <Field label="Email" error={formErrors.email}>
              <input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" />
            </Field>
            <Field label="Phone Number" error={formErrors.phone}>
              <input 
                type="tel" 
                value={phone} 
                onChange={e=>setPhone(e.target.value)} 
                placeholder="Enter your phone number (e.g., +251912345678 or +251712345678)"
                className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" 
              />
              <p className="mt-1 text-xs text-gray-500">Format: +251912345678, 0912345678, +251712345678, or 0712345678</p>
            </Field>
            <Field label="University" error={formErrors.university}>
              <select value={selectedUniversity} onChange={e=>setSelectedUniversity(e.target.value)} className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition">
                <option value="">Select University</option>
                {UNIVERSITY_OPTIONS.map(name => (
                  <option key={name} value={name}>{name === 'other' ? 'Other (type below)' : name}</option>
                ))}
              </select>
              {selectedUniversity === 'other' && (
                <div className="mt-2">
                  <input
                    type="text"
                    value={universityOther}
                    onChange={e=>setUniversityOther(e.target.value)}
                    placeholder="Enter university name"
                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  />
                </div>
              )}
            </Field>
            <Field label="Department / Major" error={formErrors.department}>
              <input value={department} onChange={e=>setDepartment(e.target.value)} className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition" />
            </Field>
            <Field label="Profile Photo (optional)">
              <input type="file" accept="image/*" onChange={e=> setProfilePhoto(e.target.files?.[0] || null)} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900/40 dark:file:text-blue-200 dark:hover:file:bg-blue-900/60" />
            </Field>
          </div>
          <div className="flex items-center justify-end gap-3 pt-6">
            <button disabled={loading} onClick={validateAndProceed} className="rounded-full bg-blue-600 text-white px-6 py-2.5 text-sm font-semibold hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">Next Step →</button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="bg-white dark:bg-gray-800/50 rounded-2xl shadow-lg p-6 sm:p-8 border border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">Step 2: Upload Documents</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Accepted: PDF, JPG, PNG. Max 10MB each. CV is optional.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <UploadField label="Student ID Card" file={docStudentId} onFile={setDocStudentId} />
            <UploadField label="University Letter" file={docUniversityLetter} onFile={setDocUniversityLetter} />
            <UploadField label="CV (PDF, optional)" accept="application/pdf" file={docCV} onFile={setDocCV} />
          </div>
          <div className="flex items-center justify-between pt-6">
            <button disabled={loading} onClick={()=>setStep(1)} className="rounded-full border border-gray-300 dark:border-gray-600 px-6 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">← Back</button>
            <button disabled={loading} onClick={validateDocuments} className="rounded-full bg-blue-600 text-white px-6 py-2.5 text-sm font-semibold hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">Next Step →</button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="bg-white dark:bg-gray-800/50 rounded-2xl shadow-lg p-6 sm:p-8 border border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">Step 3: Review & Submit</h2>
          <div className="space-y-6">
            <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
              <h3 className="font-semibold mb-3 text-gray-800 dark:text-gray-100">Personal Information</h3>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                <li className="flex justify-between"><span>Full Name:</span> <span className="font-medium text-gray-800 dark:text-gray-100">{fullName || '-'}</span></li>
                <li className="flex justify-between"><span>Student ID:</span> <span className="font-medium text-gray-800 dark:text-gray-100">{studentId || '-'}</span></li>
                <li className="flex justify-between"><span>Email:</span> <span className="font-medium text-gray-800 dark:text-gray-100">{email || '-'}</span></li>
                <li className="flex justify-between"><span>Phone:</span> <span className="font-medium text-gray-800 dark:text-gray-100">{phone || '-'}</span></li>
                <li className="flex justify-between"><span>University:</span> <span className="font-medium text-gray-800 dark:text-gray-100">{selectedUniversity === 'other' ? (universityOther || '-') : (selectedUniversity || '-')}</span></li>
                <li className="flex justify-between"><span>Department:</span> <span className="font-medium text-gray-800 dark:text-gray-100">{department || '-'}</span></li>
              </ul>
            </div>
            <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
              <h3 className="font-semibold mb-3 text-gray-800 dark:text-gray-100">Documents</h3>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                <li className="flex justify-between items-center"><span>Student ID Card:</span> <span className="font-mono text-xs bg-gray-100 dark:bg-gray-700 rounded px-2 py-1">{docStudentId?.name || '—'}</span></li>
                <li className="flex justify-between items-center"><span>University Letter:</span> <span className="font-mono text-xs bg-gray-100 dark:bg-gray-700 rounded px-2 py-1">{docUniversityLetter?.name || '—'}</span></li>
                <li className="flex justify-between items-center"><span>CV (optional):</span> <span className="font-mono text-xs bg-gray-100 dark:bg-gray-700 rounded px-2 py-1">{docCV?.name || '—'}</span></li>
              </ul>
            </div>
          </div>
          <div className="mt-6 space-y-4">
            <label className="flex items-center gap-3 text-sm cursor-pointer">
              <input type="checkbox" checked={confirm} onChange={(e)=>setConfirm(e.target.checked)} className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
              <span className="text-gray-700 dark:text-gray-300">I confirm that all information is correct.</span>
            </label>
            <p className="text-xs text-gray-500 dark:text-gray-400">Once submitted, you cannot edit your application unless it is rejected by an Administrator.</p>
          </div>
          <div className="flex items-center justify-between pt-6">
            <button disabled={loading} onClick={()=>setStep(2)} className="rounded-full border border-gray-300 dark:border-gray-600 px-6 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">← Back</button>
            <button disabled={loading || !confirm} onClick={handleSubmit} className="rounded-full bg-green-600 text-white px-6 py-2.5 text-sm font-semibold hover:bg-green-700 transition-colors shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">Submit Application</button>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="bg-white dark:bg-gray-800/50 rounded-2xl shadow-lg p-6 sm:p-8 border border-gray-200 dark:border-gray-700 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">Application Submitted!</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">An administrator will review your documents. You will receive a notification upon approval.</p>
          <div className="flex items-center justify-center gap-4 pt-2">
            <button onClick={()=>{ window.location.href = '/dashboard'; }} className="rounded-full bg-blue-600 text-white px-6 py-2.5 text-sm font-semibold hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg">Go to Dashboard</button>
            <button onClick={downloadSummary} className="rounded-full border border-gray-300 dark:border-gray-600 px-6 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">Download Summary</button>
          </div>
        </section>
      )}
      </div>
    </main>
  );
}

function StepItem({ label, stepNum, active, done, loading }: { label: string; stepNum: number; active?: boolean; done?: boolean; loading?: boolean }) {
  return (
    <div className={`flex flex-col items-center gap-2 w-24 ${active ? 'font-semibold text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}>
      <div className={`h-8 w-8 rounded-full border-2 flex items-center justify-center text-sm transition-colors ${done ? 'bg-green-500 border-green-500 text-white' : active ? 'border-blue-600 dark:border-blue-400' : 'border-gray-300 dark:border-gray-600'}`}>
        {loading ? (
          <svg className="animate-spin h-5 w-5 text-blue-600 dark:text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        ) : (done ? '✓' : stepNum)}
      </div>
      <span className="text-xs text-center">{label}</span>
    </div>
  );
}

function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <label className="block">
      <div className="mb-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300">{label}</div>
      {children}
      {error && <div className="mt-1 text-xs text-red-500">{error}</div>}
    </label>
  );
}

function UploadField({ label, accept, file, onFile }: { label: string; accept?: string; file: File | null; onFile: (f: File | null) => void }) {
  return (
    <div className="space-y-1.5">
      <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">{label}</div>
      {!file ? (
        <label className="w-full flex flex-col items-center px-4 py-6 bg-gray-50 dark:bg-gray-700/50 text-blue-600 dark:text-blue-300 rounded-lg shadow-sm border border-gray-300 dark:border-gray-600 cursor-pointer hover:bg-blue-50 dark:hover:bg-gray-700 transition">
          <svg className="w-8 h-8" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4 4-4-4h3V9h2v2z" /></svg>
          <span className="mt-2 text-xs font-medium">Click to upload a file</span>
          <input
            type="file"
            accept={accept || 'application/pdf,image/*'}
            className="hidden"
            onChange={(e)=> onFile(e.target.files?.[0] || null)}
          />
        </label>
      ) : (
        <div className="flex items-center justify-between rounded-lg border border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20 text-green-900 dark:text-green-100 px-3 py-2 text-sm">
          <span className="truncate font-medium pr-2">{file.name}</span>
          <button
            type="button"
            onClick={()=> onFile(null)}
            className="text-xs rounded-full h-5 w-5 flex items-center justify-center bg-green-200 hover:bg-green-300 dark:bg-green-800 dark:hover:bg-green-700 font-bold"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
