"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLanguage } from "../../lib/language-context";
import { useToken } from "@/lib/hooks";
import { User } from "@/types";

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

function resolveUniversitySelection(universityName?: string): { selected: string; other: string } {
  const trimmed = (universityName || "").trim();
  if (!trimmed) return { selected: "", other: "" };
  const matched = UNIVERSITY_OPTIONS.find(
    (opt) => opt !== "other" && opt.toLowerCase() === trimmed.toLowerCase()
  );
  if (matched) return { selected: matched, other: "" };
  return { selected: "other", other: trimmed };
}

export default function ApplyPage() {
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const apiBase = useMemo(() => process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000", []);
  const { token, isLoaded: tokenLoaded } = useToken();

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
  const dirtyFieldsRef = useRef<Set<string>>(new Set());

  // Application record
  const [applicationId, setApplicationId] = useState<string | null>(null);

  // Step 2: documents
  const [docStudentId, setDocStudentId] = useState<File | null>(null);
    const [docUniversityLetter, setDocUniversityLetter] = useState<File | null>(null);
  const [docCV, setDocCV] = useState<File | null>(null);
  
  const [confirm, setConfirm] = useState(false);

  const applyUserPrefill = useCallback((u: Partial<User>, uniList?: University[]) => {
    if (u.name && !dirtyFieldsRef.current.has("fullName")) {
      setFullName(u.name);
    }
    if (u.email && !dirtyFieldsRef.current.has("email")) {
      setEmail(u.email);
    }
    if (u.phone && !dirtyFieldsRef.current.has("phone")) {
      setPhone(u.phone);
    }
    if (u.studentId && !dirtyFieldsRef.current.has("studentId")) {
      setStudentId(u.studentId);
    }
    if (!dirtyFieldsRef.current.has("university")) {
      if (u.universityId) {
        setUniversityId(u.universityId);
      }
      const resolvedName =
        (u.universityName || "").trim() ||
        (u.universityId && uniList
          ? uniList.find((uni) => uni._id === u.universityId)?.name || ""
          : "");
      if (resolvedName) {
        const { selected, other } = resolveUniversitySelection(resolvedName);
        setSelectedUniversity(selected);
        setUniversityOther(other);
      }
    }
  }, []);

  useEffect(() => {
    // Pre-fill from localStorage user immediately if present
    try {
      const uStr = localStorage.getItem('user');
      if (uStr) {
        const u = JSON.parse(uStr);
        if (u) applyUserPrefill(u);
      }
    } catch {}
  }, [applyUserPrefill]);

  useEffect(() => {
    if (!tokenLoaded || !token) return;
    let cancelled = false;

    const refreshUser = async () => {
      try {
        const res = await fetch(`${apiBase}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const json = await res.json();
        if (!cancelled && json?.user) {
          const freshUser: User = {
            ...json.user,
            _id: json.user._id || json.user.id || '',
          };
          try {
            localStorage.setItem('user', JSON.stringify(freshUser));
          } catch {}
          applyUserPrefill(freshUser, universities);
        }
      } catch {}
    };

    refreshUser();
    return () => {
      cancelled = true;
    };
  }, [apiBase, token, tokenLoaded, applyUserPrefill, universities]);

  useEffect(() => {
    // Fallback if cached user only had universityId without universityName
    if (
      universities.length > 0 &&
      universityId &&
      !selectedUniversity &&
      !dirtyFieldsRef.current.has("university")
    ) {
      const matchedUni = universities.find((u) => u._id === universityId);
      if (matchedUni?.name) {
        const { selected, other } = resolveUniversitySelection(matchedUni.name);
        setSelectedUniversity(selected);
        setUniversityOther(other);
      }
    }
  }, [universities, universityId, selectedUniversity]);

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
    <main className="min-h-screen bg-background text-foreground p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Top bar */}
        <div className="bg-card rounded-2xl px-6 py-4 mb-8 flex items-center justify-between border border-border">
          <h1 className="text-xl font-bold text-foreground">Apply for Internship</h1>
          <div className="flex items-center gap-4">
            <button className="relative rounded-lg border border-border h-9 w-9 flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors" aria-label="Notifications" onClick={() => {}}>
              <i className="fi fi-rr-bell text-base" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary"></span>
            </button>
            <button onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href='/'; }} className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted transition-colors">Logout</button>
          </div>
        </div>

        {/* Progress tracker */}
        <div className="bg-card rounded-2xl p-6 mb-8 border border-border">
          <div className="flex items-center justify-between">
            <StepItem label="Personal Info" stepNum={1} active={step===1} done={step>1} loading={loading && step === 1} />
            <div className="flex-1 h-1 bg-muted rounded-full mx-4" />
            <StepItem label="Documents" stepNum={2} active={step===2} done={step>2} />
            <div className="flex-1 h-1 bg-muted rounded-full mx-4" />
            <StepItem label="Review" stepNum={3} active={step===3} done={step>3} loading={loading && step === 3} />
          </div>
        </div>

      {error && <div className="mb-4 rounded border border-[#ff5630]/40 bg-[#ff5630]/10 text-[#ff5630] p-3 text-sm">{error}</div>}
      {success && <div className="mb-4 rounded border border-[#58B884]/40 bg-[#58B884]/10 text-[#58B884] p-3 text-sm">{success}</div>}

      {/* Steps */}
      {step === 1 && (
        <section className="bg-card rounded-2xl p-6 sm:p-8 border border-border">
          <h2 className="text-2xl font-bold text-foreground mb-6">Step 1: Personal Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Field label="Full Name" error={formErrors.fullName}>
              <input value={fullName} onChange={e=>{ dirtyFieldsRef.current.add("fullName"); setFullName(e.target.value); }} className="w-full rounded-lg border border-border bg-background text-foreground px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary focus:outline-none transition" />
            </Field>
            <Field label="Student ID" error={formErrors.studentId}>
              <input value={studentId} onChange={e=>{ dirtyFieldsRef.current.add("studentId"); setStudentId(e.target.value); }} className="w-full rounded-lg border border-border bg-background text-foreground px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary focus:outline-none transition" />
            </Field>
            <Field label="Email" error={formErrors.email}>
              <input type="email" value={email} onChange={e=>{ dirtyFieldsRef.current.add("email"); setEmail(e.target.value); }} className="w-full rounded-lg border border-border bg-background text-foreground px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary focus:outline-none transition" />
            </Field>
            <Field label="Phone Number" error={formErrors.phone}>
              <input 
                type="tel" 
                value={phone} 
                onChange={e=>{ dirtyFieldsRef.current.add("phone"); setPhone(e.target.value); }} 
                placeholder="Enter your phone number (e.g., +251912345678 or +251712345678)"
                className="w-full rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary focus:outline-none transition" 
              />
              <p className="mt-1 text-xs text-muted-foreground">Format: +251912345678, 0912345678, +251712345678, or 0712345678</p>
            </Field>
            <Field label="University" error={formErrors.university}>
              <select value={selectedUniversity} onChange={e=>{ dirtyFieldsRef.current.add("university"); setSelectedUniversity(e.target.value); if (e.target.value !== 'other') setUniversityOther(''); }} className="w-full rounded-lg border border-border bg-background text-foreground px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary focus:outline-none transition">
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
                    onChange={e=>{ dirtyFieldsRef.current.add("university"); setUniversityOther(e.target.value); }}
                    placeholder="Enter university name"
                    className="w-full rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary focus:outline-none transition"
                  />
                </div>
              )}
            </Field>
            <Field label="Department / Major" error={formErrors.department}>
              <input value={department} onChange={e=>setDepartment(e.target.value)} className="w-full rounded-lg border border-border bg-background text-foreground px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary focus:outline-none transition" />
            </Field>
            <Field label="Profile Photo (optional)">
              <input type="file" accept="image/*" onChange={e=> setProfilePhoto(e.target.files?.[0] || null)} className="w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/15 file:text-primary hover:file:bg-primary/25" />
            </Field>
          </div>
          <div className="flex items-center justify-end gap-3 pt-6">
            <button disabled={loading} onClick={validateAndProceed} className="rounded-full bg-primary text-primary-foreground px-6 py-2.5 text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed">Next Step →</button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="bg-card rounded-2xl p-6 sm:p-8 border border-border">
          <h2 className="text-2xl font-bold text-foreground mb-2">Step 2: Upload Documents</h2>
          <p className="text-sm text-muted-foreground mb-6">Accepted: PDF, JPG, PNG. Max 10MB each. CV is optional.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <UploadField label="Student ID Card" file={docStudentId} onFile={setDocStudentId} />
            <UploadField label="University Letter" file={docUniversityLetter} onFile={setDocUniversityLetter} />
            <UploadField label="CV (PDF, optional)" accept="application/pdf" file={docCV} onFile={setDocCV} />
          </div>
          <div className="flex items-center justify-between pt-6">
            <button disabled={loading} onClick={()=>setStep(1)} className="rounded-full border border-border px-6 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors">← Back</button>
            <button disabled={loading} onClick={validateDocuments} className="rounded-full bg-primary text-primary-foreground px-6 py-2.5 text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed">Next Step →</button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="bg-card rounded-2xl p-6 sm:p-8 border border-border">
          <h2 className="text-2xl font-bold text-foreground mb-6">Step 3: Review & Submit</h2>
          <div className="space-y-6">
            <div className="rounded-lg border border-border p-4 bg-background">
              <h3 className="font-semibold mb-3 text-foreground">Personal Information</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex justify-between"><span>Full Name:</span> <span className="font-medium text-foreground">{fullName || '-'}</span></li>
                <li className="flex justify-between"><span>Student ID:</span> <span className="font-medium text-foreground">{studentId || '-'}</span></li>
                <li className="flex justify-between"><span>Email:</span> <span className="font-medium text-foreground">{email || '-'}</span></li>
                <li className="flex justify-between"><span>Phone:</span> <span className="font-medium text-foreground">{phone || '-'}</span></li>
                <li className="flex justify-between"><span>University:</span> <span className="font-medium text-foreground">{selectedUniversity === 'other' ? (universityOther || '-') : (selectedUniversity || '-')}</span></li>
                <li className="flex justify-between"><span>Department:</span> <span className="font-medium text-foreground">{department || '-'}</span></li>
              </ul>
            </div>
            <div className="rounded-lg border border-border p-4 bg-background">
              <h3 className="font-semibold mb-3 text-foreground">Documents</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex justify-between items-center"><span>Student ID Card:</span> <span className="font-mono text-xs bg-muted text-foreground rounded px-2 py-1">{docStudentId?.name || '—'}</span></li>
                <li className="flex justify-between items-center"><span>University Letter:</span> <span className="font-mono text-xs bg-muted text-foreground rounded px-2 py-1">{docUniversityLetter?.name || '—'}</span></li>
                <li className="flex justify-between items-center"><span>CV (optional):</span> <span className="font-mono text-xs bg-muted text-foreground rounded px-2 py-1">{docCV?.name || '—'}</span></li>
              </ul>
            </div>
          </div>
          <div className="mt-6 space-y-4">
            <label className="flex items-center gap-3 text-sm cursor-pointer">
              <input type="checkbox" checked={confirm} onChange={(e)=>setConfirm(e.target.checked)} className="h-5 w-5 rounded border-border accent-[#FD7B41]" />
              <span className="text-foreground">I confirm that all information is correct.</span>
            </label>
            <p className="text-xs text-muted-foreground">Once submitted, you cannot edit your application unless it is rejected by an Administrator.</p>
          </div>
          <div className="flex items-center justify-between pt-6">
            <button disabled={loading} onClick={()=>setStep(2)} className="rounded-full border border-border px-6 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors">← Back</button>
            <button disabled={loading || !confirm} onClick={handleSubmit} className="rounded-full bg-primary text-primary-foreground px-6 py-2.5 text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed">Submit Application</button>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="bg-card rounded-xl border border-border p-6 sm:p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#58B884]/15 flex items-center justify-center">
            <i className="fi fi-rr-check-circle text-3xl text-[#58B884]" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">Application Submitted!</h2>
          <p className="text-muted-foreground mb-6">An administrator will review your documents. You will receive a notification upon approval.</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button onClick={()=>{ window.location.href = '/dashboard'; }} className="rounded-lg bg-primary text-primary-foreground px-6 py-2.5 text-sm font-medium hover:bg-primary-hover transition-colors">Go to Dashboard</button>
            <button onClick={downloadSummary} className="rounded-lg border border-border px-6 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors">Download Summary</button>
          </div>
        </section>
      )}
      </div>
    </main>
  );
}

function StepItem({ label, stepNum, active, done, loading }: { label: string; stepNum: number; active?: boolean; done?: boolean; loading?: boolean }) {
  return (
    <div className={`flex flex-col items-center gap-2 w-24 ${active ? 'font-semibold text-primary' : 'text-muted-foreground'}`}>
      <div className={`h-8 w-8 rounded-full border-2 flex items-center justify-center text-sm transition-colors ${done ? 'bg-[#58B884] border-[#58B884] text-[#202225]' : active ? 'border-primary text-primary' : 'border-border text-muted-foreground'}`}>
        {loading ? (
          <div className="animate-spin h-4 w-4 rounded-full border-2 border-border border-t-primary" />
        ) : (done ? <i className="fi fi-rr-check text-xs" /> : stepNum)}
      </div>
      <span className="text-xs text-center">{label}</span>
    </div>
  );
}

function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <label className="block">
      <div className="mb-1.5 text-sm font-semibold text-foreground">{label}</div>
      {children}
      {error && <div className="mt-1 text-xs text-[#ff5630]">{error}</div>}
    </label>
  );
}

function UploadField({ label, accept, file, onFile }: { label: string; accept?: string; file: File | null; onFile: (f: File | null) => void }) {
  return (
    <div className="space-y-1.5">
      <div className="text-sm font-semibold text-foreground">{label}</div>
      {!file ? (
        <label className="w-full flex flex-col items-center px-4 py-6 bg-background text-primary rounded-lg border border-border cursor-pointer hover:bg-muted transition">
          <svg className="w-8 h-8" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4 4-4-4h3V9h2v2z" /></svg>
          <span className="mt-2 text-xs font-medium text-foreground">Click to upload a file</span>
          <input
            type="file"
            accept={accept || 'application/pdf,image/*'}
            className="hidden"
            onChange={(e)=> onFile(e.target.files?.[0] || null)}
          />
        </label>
      ) : (
        <div className="flex items-center justify-between rounded-lg border border-[#58B884]/40 bg-[#58B884]/15 text-foreground px-3 py-2 text-sm">
          <span className="truncate font-medium pr-2">{file.name}</span>
          <button
            type="button"
            onClick={()=> onFile(null)}
            className="text-xs rounded-full h-5 w-5 flex items-center justify-center bg-muted hover:bg-card text-foreground font-bold"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
