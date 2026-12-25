"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useToken } from "@/lib/hooks";
import { Field as InternshipField, User } from "@/types";
import { StickyKeyboardBar } from "@/components/MobilePrimitives";

type University = { _id: string; name: string };
type Step = 1 | 2 | 3 | 4; // 4 = confirmation

export default function ApplyPage() {
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [fieldsLoading, setFieldsLoading] = useState(true);
  const [fieldsError, setFieldsError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const apiBase = useMemo(() => process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000", []);
  const { token, isLoaded: tokenLoaded } = useToken();

  // Logged-in student profile (already registered)
  const [profile, setProfile] = useState<Partial<User>>({});
  const [universities, setUniversities] = useState<University[]>([]);

  // Optional fallback inputs ONLY if missing from profile
  const [departmentInput, setDepartmentInput] = useState("");
  const [universityInput, setUniversityInput] = useState("");

  // Step 1: Choose internship field
  const [fields, setFields] = useState<InternshipField[]>([]);
  const [selectedFieldId, setSelectedFieldId] = useState<string>("");

  // Application record
  const [applicationId, setApplicationId] = useState<string | null>(null);

  // Step 2: Documents
  const [docStudentId, setDocStudentId] = useState<File | null>(null);
  const [docUniversityLetter, setDocUniversityLetter] = useState<File | null>(null);
  const [docCV, setDocCV] = useState<File | null>(null);

  // Step 3: Confirmation
  const [confirm, setConfirm] = useState(false);

  const hydrateFromUser = useCallback((u: Partial<User>) => {
    setProfile(u);
    if (u.department) setDepartmentInput(u.department);
    if (u.universityId) setUniversityInput(u.universityId);
  }, []);

  useEffect(() => {
    try {
      const uStr = localStorage.getItem("user");
      if (uStr) {
        const parsed = JSON.parse(uStr);
        if (parsed) hydrateFromUser(parsed);
      }
    } catch {}
  }, [hydrateFromUser]);

  // Refresh profile from backend JWT session
  useEffect(() => {
    if (!tokenLoaded || !token) return;
    let cancelled = false;
    fetch(`${apiBase}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !json?.user) return;
        const freshUser: User = { ...json.user, _id: json.user._id || json.user.id || "" };
        try {
          localStorage.setItem("user", JSON.stringify(freshUser));
        } catch {}
        hydrateFromUser(freshUser);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [apiBase, token, tokenLoaded, hydrateFromUser]);

  // Load universities list (used to display name / resolve fallback)
  useEffect(() => {
    fetch(`${apiBase}/universities/public`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.universities) setUniversities(json.universities);
      })
      .catch(() => {});
  }, [apiBase]);

  // Load active internship fields so student can choose first
  useEffect(() => {
    if (!tokenLoaded) return;
    if (!token) {
      setFieldsLoading(false);
      return;
    }
    let cancelled = false;
    setFieldsLoading(true);
    setFieldsError(null);
    fetch(`${apiBase}/fields`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load internship fields");
        return json;
      })
      .then((json) => {
        if (!cancelled) setFields(json.fields || []);
      })
      .catch((e: any) => {
        if (!cancelled) setFieldsError(e.message || "Could not load internship fields.");
      })
      .finally(() => {
        if (!cancelled) setFieldsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [apiBase, token, tokenLoaded]);

  const selectedField = useMemo(
    () => fields.find((f) => f._id === selectedFieldId) || null,
    [fields, selectedFieldId]
  );

  const resolvedUniversityId = profile.universityId || universityInput;
  const resolvedUniversityName = useMemo(() => {
    if (profile.universityName) return profile.universityName;
    if (resolvedUniversityId) {
      return universities.find((u) => u._id === resolvedUniversityId)?.name || "";
    }
    return "";
  }, [profile.universityName, resolvedUniversityId, universities]);

  const resolvedDepartment = (profile.department || departmentInput).trim();

  const handleProceedToDocs = async () => {
    if (!token) {
      setError("Please sign in to submit an internship application.");
      return;
    }
    if (!selectedFieldId) {
      setError("Please choose the internship field you want to enroll in before continuing.");
      return;
    }
    if (!resolvedUniversityId) {
      setError("Please select your university or update it in your profile.");
      return;
    }

    // Reuse already-created draft if user went back from Step 2
    if (applicationId) {
      setError(null);
      setStep(2);
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          selectedField: selectedFieldId,
          universityId: resolvedUniversityId,
          department: resolvedDepartment || undefined,
          title: "Internship Application",
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to create application");
      setApplicationId(json.application?._id || null);
      setStep(2);
    } catch (e: any) {
      setError(e.message || "Failed to create application");
    } finally {
      setLoading(false);
    }
  };

  const validateDocuments = () => {
    if (!docStudentId) {
      setError("Student ID Card is required.");
      return;
    }
    if (!docUniversityLetter) {
      setError("University Letter is required.");
      return;
    }
    setError(null);
    setStep(3);
  };

  async function uploadOne(file: File, label: string) {
    if (!applicationId) throw new Error("Missing application id");
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`${apiBase}/applications/${applicationId}/documents`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Failed to upload ${label}: ${txt}`);
    }
  }

  const downloadSummary = () => {
    const docsList = [
      docStudentId && `- ${docStudentId.name} (Student ID Card)`,
      docUniversityLetter && `- ${docUniversityLetter.name} (University Letter)`,
      docCV && `- ${docCV.name} (CV)`,
    ].filter(Boolean);

    const summaryText = `
INTERNSHIP APPLICATION SUMMARY
==============================

Application ID: ${applicationId || "Pending"}
Submission Date: ${new Date().toLocaleDateString()}
Status: Submitted
Chosen Field: ${selectedField?.name || "—"}

STUDENT PROFILE
---------------
Full Name: ${profile.name || "—"}
Email: ${profile.email || "—"}
Phone: ${profile.phone || "—"}
University: ${resolvedUniversityName || "—"}
Major / Department: ${resolvedDepartment || "—"}

UPLOADED DOCUMENTS
------------------
${docsList.length > 0 ? docsList.join("\n") : "No documents uploaded"}

NEXT STEPS
----------
1. Your application has been submitted successfully
2. An administrator will review your documents
3. You will receive a notification upon approval
4. Check your dashboard regularly for updates

Generated on: ${new Date().toLocaleString()}
    `.trim();

    const blob = new Blob([summaryText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `internship-application-summary-${applicationId || "draft"}.txt`;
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
      const uploads: Promise<any>[] = [];
      if (docStudentId) uploads.push(uploadOne(docStudentId, "Student ID"));
      if (docUniversityLetter) uploads.push(uploadOne(docUniversityLetter, "University Letter"));
      if (docCV) uploads.push(uploadOne(docCV, "CV"));
      await Promise.all(uploads);

      const res = await fetch(`${apiBase}/applications/${applicationId}/submit`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || "Failed to submit");
      }
      setSuccess("Your application has been submitted successfully.");
      setStep(4);
    } catch (e: any) {
      setError(e.message || "Submission failed");
    } finally {
      setLoading(false);
    }
  };

  if (tokenLoaded && !token) {
    return (
      <main className="min-h-screen bg-background text-foreground px-4 py-12">
        <div className="max-w-lg mx-auto rounded-2xl border border-border bg-card p-6 sm:p-8 text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-foreground mb-2">Sign in to Apply</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Use your student account so we can load your profile details automatically.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/login" className="rounded-lg bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:bg-primary-hover transition-colors">
              Sign In
            </Link>
            <Link href="/register" className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors">
              Create Account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground p-4 pb-28 sm:p-6 lg:p-8 md:pb-8">
      <div className="max-w-4xl mx-auto">
        {/* Top bar */}
        <div className="bg-card rounded-2xl px-4 sm:px-6 py-4 mb-6 flex items-center justify-between gap-3 border border-border">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-foreground truncate">Apply for Internship</h1>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              Choose your field, upload required documents, and submit for approval
            </p>
          </div>
          <Link
            href="/dashboard"
            className="rounded-lg border border-border px-3.5 py-2 text-xs sm:text-sm font-medium text-foreground hover:bg-muted transition-colors flex-shrink-0"
          >
            Dashboard
          </Link>
        </div>

        {/* Progress tracker */}
        <div className="bg-card rounded-2xl p-4 sm:p-6 mb-6 border border-border">
          <div className="flex items-center justify-between">
            <StepItem label="Choose Field" stepNum={1} active={step === 1} done={step > 1} loading={loading && step === 1} />
            <div className={`flex-1 h-1 rounded-full mx-2 sm:mx-4 ${step > 1 ? "bg-[#58B884]" : "bg-muted"}`} />
            <StepItem label="Documents" stepNum={2} active={step === 2} done={step > 2} />
            <div className={`flex-1 h-1 rounded-full mx-2 sm:mx-4 ${step > 2 ? "bg-[#58B884]" : "bg-muted"}`} />
            <StepItem label="Review" stepNum={3} active={step === 3} done={step > 3} loading={loading && step === 3} />
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-[#ff5630]/40 bg-[#ff5630]/10 text-[#ff5630] px-4 py-3 text-sm flex items-start gap-2">
            <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
            </svg>
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="mb-4 rounded-lg border border-[#58B884]/40 bg-[#58B884]/10 text-[#58B884] px-4 py-3 text-sm flex items-start gap-2">
            <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
            <span>{success}</span>
          </div>
        )}

        {/* Step 1: Choose Internship Field & Confirm Profile */}
        {step === 1 && (
          <section className="space-y-6">
            {/* Field Selection */}
            <div className="bg-card rounded-2xl p-4 sm:p-6 border border-border">
              <div className="mb-5">
                <h2 className="text-lg sm:text-xl font-bold text-foreground">1. Choose Your Internship Field</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Select the field you want to be enrolled in. You will upload your documents next and wait for approval.
                </p>
              </div>

              {fieldsLoading && (
                <div className="flex items-center justify-center gap-2.5 py-10 text-sm text-muted-foreground">
                  <div className="animate-spin h-5 w-5 rounded-full border-2 border-border border-t-primary" />
                  Loading available fields…
                </div>
              )}

              {!fieldsLoading && fieldsError && (
                <div className="rounded-lg border border-[#ff5630]/35 bg-[#ff5630]/10 p-4 text-sm text-[#ff5630]">
                  {fieldsError}
                </div>
              )}

              {!fieldsLoading && !fieldsError && fields.length === 0 && (
                <div className="rounded-lg border border-dashed border-border bg-background p-8 text-center">
                  <p className="text-sm font-medium text-foreground">No active internship fields available right now.</p>
                  <p className="text-xs text-muted-foreground mt-1">Please check back later or contact the administrator.</p>
                </div>
              )}

              {!fieldsLoading && !fieldsError && fields.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {fields.map((field) => {
                    const isSelected = selectedFieldId === field._id;
                    const remaining =
                      typeof field.quota === "number" && field.quota > 0
                        ? Math.max(0, field.quota - (field.assignedCount || 0))
                        : null;
                    return (
                      <button
                        key={field._id}
                        type="button"
                        onClick={() => {
                          setSelectedFieldId(field._id);
                          setError(null);
                        }}
                        className={`text-left rounded-xl border p-4 transition-colors flex flex-col gap-2 ${
                          isSelected
                            ? "border-primary bg-primary/10 ring-1 ring-primary/40"
                            : "border-border bg-background hover:border-primary/40"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm sm:text-base font-semibold text-foreground">{field.name}</h3>
                          <span
                            className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 mt-0.5 ${
                              isSelected
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-card"
                            }`}
                          >
                            {isSelected && (
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                              </svg>
                            )}
                          </span>
                        </div>
                        {field.description && (
                          <p className="text-xs text-muted-foreground leading-relaxed">{field.description}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-muted-foreground">
                          {remaining !== null && (
                            <span className="rounded-full border border-border bg-card px-2.5 py-0.5">
                              {remaining} / {field.quota} seats left
                            </span>
                          )}
                          {field.startDate && (
                            <span className="rounded-full border border-border bg-card px-2.5 py-0.5">
                              Starts {new Date(field.startDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Pre-filled Student Profile Summary */}
            <div className="bg-card rounded-2xl p-4 sm:p-6 border border-border">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-sm sm:text-base font-semibold text-foreground">Your Account Details</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Pulled automatically from your logged-in profile.</p>
                </div>
                <Link
                  href="/dashboard/profile"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Edit Profile
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                <ProfileItem label="Full Name" value={profile.name} />
                <ProfileItem label="Email" value={profile.email} />
                <ProfileItem label="Phone" value={profile.phone} />
                <ProfileItem label="University" value={resolvedUniversityName} />
                <ProfileItem label="Major / Department" value={resolvedDepartment} />
              </div>

              {/* Only show inputs for fields that are missing on the student's profile */}
              {(!profile.universityId || !profile.department) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-border">
                  {!profile.universityId && (
                    <label className="block">
                      <span className="block text-xs font-semibold text-foreground mb-1.5">University (required)</span>
                      <select
                        value={universityInput}
                        onChange={(e) => setUniversityInput(e.target.value)}
                        className="w-full rounded-lg border border-border bg-background text-foreground px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                      >
                        <option value="">Select your university</option>
                        {universities.map((u) => (
                          <option key={u._id} value={u._id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {!profile.department && (
                    <label className="block">
                      <span className="block text-xs font-semibold text-foreground mb-1.5">Major / Department (optional)</span>
                      <input
                        type="text"
                        value={departmentInput}
                        onChange={(e) => setDepartmentInput(e.target.value)}
                        placeholder="e.g. Computer Science"
                        className="w-full rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                      />
                    </label>
                  )}
                </div>
              )}

              <StickyKeyboardBar className="md:flex md:justify-end md:pt-6">
                <button
                  disabled={loading || !selectedFieldId}
                  onClick={handleProceedToDocs}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg bg-primary text-primary-foreground px-6 py-2.5 text-base font-medium hover:bg-primary-hover active:scale-[0.98] transition-[background-color,transform] disabled:opacity-50 disabled:cursor-not-allowed w-full md:w-auto"
                >
                  {loading ? "Saving…" : "Continue to Documents →"}
                </button>
              </StickyKeyboardBar>
            </div>
          </section>
        )}

        {/* Step 2: Upload Documents */}
        {step === 2 && (
          <section className="bg-card rounded-2xl p-4 sm:p-8 border border-border">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
              <div>
                <h2 className="text-lg sm:text-2xl font-bold text-foreground">2. Upload Required Documents</h2>
                <p className="text-sm text-muted-foreground mt-1">Accepted: PDF, JPG, PNG. Max 10MB each. CV is optional.</p>
              </div>
              {selectedField && (
                <span className="rounded-full border border-primary/35 bg-primary/10 text-primary px-3 py-1 text-xs font-semibold">
                  {selectedField.name}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <UploadField label="Student ID Card *" file={docStudentId} onFile={setDocStudentId} />
              <UploadField label="University Letter *" file={docUniversityLetter} onFile={setDocUniversityLetter} />
              <UploadField label="CV (PDF, optional)" accept="application/pdf" file={docCV} onFile={setDocCV} />
            </div>
            <StickyKeyboardBar className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 md:pt-6">
              <button
                disabled={loading}
                onClick={() => setStep(1)}
                className="min-h-[44px] rounded-lg border border-border px-6 py-2.5 text-base font-medium text-foreground hover:bg-muted active:scale-[0.98] transition-[background-color,transform]"
              >
                ← Back
              </button>
              <button
                disabled={loading}
                onClick={validateDocuments}
                className="min-h-[44px] rounded-lg bg-primary text-primary-foreground px-6 py-2.5 text-base font-medium hover:bg-primary-hover active:scale-[0.98] transition-[background-color,transform] disabled:opacity-50"
              >
                Review Application →
              </button>
            </StickyKeyboardBar>
          </section>
        )}

        {/* Step 3: Review & Submit */}
        {step === 3 && (
          <section className="bg-card rounded-2xl p-4 sm:p-8 border border-border">
            <h2 className="text-lg sm:text-2xl font-bold text-foreground mb-6">3. Review & Submit</h2>
            <div className="space-y-4">
              <div className="rounded-xl border border-primary/35 bg-primary/10 p-4">
                <div className="text-xs font-medium text-primary uppercase tracking-wider">Selected Internship Field</div>
                <div className="text-base sm:text-lg font-semibold text-foreground mt-1">{selectedField?.name || "—"}</div>
                {selectedField?.description && (
                  <p className="text-xs text-muted-foreground mt-1">{selectedField.description}</p>
                )}
              </div>

              <div className="rounded-xl border border-border p-4 bg-background">
                <h3 className="text-sm font-semibold mb-3 text-foreground">Student Profile</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex justify-between gap-4"><span>Full Name:</span><span className="font-medium text-foreground text-right">{profile.name || "—"}</span></li>
                  <li className="flex justify-between gap-4"><span>Email:</span><span className="font-medium text-foreground text-right break-all">{profile.email || "—"}</span></li>
                  <li className="flex justify-between gap-4"><span>Phone:</span><span className="font-medium text-foreground text-right">{profile.phone || "—"}</span></li>
                  <li className="flex justify-between gap-4"><span>University:</span><span className="font-medium text-foreground text-right">{resolvedUniversityName || "—"}</span></li>
                  <li className="flex justify-between gap-4"><span>Major / Department:</span><span className="font-medium text-foreground text-right">{resolvedDepartment || "—"}</span></li>
                </ul>
              </div>

              <div className="rounded-xl border border-border p-4 bg-background">
                <h3 className="text-sm font-semibold mb-3 text-foreground">Uploaded Documents</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex justify-between items-center gap-3"><span>Student ID Card:</span><span className="font-mono text-xs bg-muted text-foreground rounded px-2 py-1 truncate max-w-[60%]">{docStudentId?.name || "—"}</span></li>
                  <li className="flex justify-between items-center gap-3"><span>University Letter:</span><span className="font-mono text-xs bg-muted text-foreground rounded px-2 py-1 truncate max-w-[60%]">{docUniversityLetter?.name || "—"}</span></li>
                  <li className="flex justify-between items-center gap-3"><span>CV (optional):</span><span className="font-mono text-xs bg-muted text-foreground rounded px-2 py-1 truncate max-w-[60%]">{docCV?.name || "—"}</span></li>
                </ul>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <label className="flex items-start gap-3 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirm}
                  onChange={(e) => setConfirm(e.target.checked)}
                  className="h-4 w-4 mt-0.5 rounded border-border accent-[#FD7B41]"
                />
                <span className="text-foreground">I confirm my chosen internship field and uploaded documents are correct.</span>
              </label>
              <p className="text-xs text-muted-foreground">Once submitted, your application goes to an administrator for review and approval.</p>
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-6">
              <button
                disabled={loading}
                onClick={() => setStep(2)}
                className="rounded-lg border border-border px-6 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
              >
                ← Back
              </button>
              <button
                disabled={loading || !confirm}
                onClick={handleSubmit}
                className="rounded-lg bg-primary text-primary-foreground px-6 py-2.5 text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Submitting…" : "Submit Application"}
              </button>
            </div>
          </section>
        )}

        {/* Step 4: Submitted */}
        {step === 4 && (
          <section className="bg-card rounded-2xl border border-border p-6 sm:p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#58B884]/15 border border-[#58B884]/35 flex items-center justify-center text-[#58B884]">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">Application Submitted!</h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              You applied for <span className="text-foreground font-medium">{selectedField?.name || "your chosen field"}</span>. An administrator will review your documents and notify you once approved.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/dashboard" className="rounded-lg bg-primary text-primary-foreground px-6 py-2.5 text-sm font-medium hover:bg-primary-hover transition-colors w-full sm:w-auto">
                Go to Dashboard
              </Link>
              <button onClick={downloadSummary} className="rounded-lg border border-border px-6 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors w-full sm:w-auto">
                Download Summary
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function ProfileItem({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-lg border border-border bg-background px-3.5 py-2.5 min-w-0">
      <div className="text-[11px] text-muted-foreground uppercase tracking-wider">{label}</div>
      <div className="text-sm font-medium text-foreground truncate mt-0.5">{value || "Not set"}</div>
    </div>
  );
}

function StepItem({ label, stepNum, active, done, loading }: { label: string; stepNum: number; active?: boolean; done?: boolean; loading?: boolean }) {
  return (
    <div className={`flex flex-col items-center gap-1.5 w-20 sm:w-28 flex-shrink-0 ${active ? "font-semibold text-primary" : "text-muted-foreground"}`}>
      <div
        className={`h-8 w-8 rounded-full border-2 flex items-center justify-center text-sm transition-colors ${
          done
            ? "bg-[#58B884] border-[#58B884] text-[#202225]"
            : active
              ? "border-primary text-primary"
              : "border-border text-muted-foreground"
        }`}
      >
        {loading ? (
          <div className="animate-spin h-4 w-4 rounded-full border-2 border-border border-t-primary" />
        ) : done ? (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
        ) : (
          stepNum
        )}
      </div>
      <span className="text-[11px] sm:text-xs text-center leading-tight">{label}</span>
    </div>
  );
}

function UploadField({ label, accept, file, onFile }: { label: string; accept?: string; file: File | null; onFile: (f: File | null) => void }) {
  return (
    <div className="space-y-1.5 min-w-0">
      <div className="text-sm font-semibold text-foreground">{label}</div>
      {!file ? (
        <label className="w-full flex flex-col items-center px-4 py-6 bg-background text-primary rounded-xl border border-dashed border-border cursor-pointer hover:border-primary/50 hover:bg-muted/60 transition">
          <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" />
          </svg>
          <span className="mt-2 text-xs font-medium text-foreground">Click to upload a file</span>
          <input
            type="file"
            accept={accept || "application/pdf,image/*"}
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0] || null)}
          />
        </label>
      ) : (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#58B884]/40 bg-[#58B884]/15 text-foreground px-3.5 py-2.5 text-sm">
          <span className="truncate font-medium min-w-0">{file.name}</span>
          <button
            type="button"
            onClick={() => onFile(null)}
            className="text-xs rounded-full h-6 w-6 flex items-center justify-center bg-muted hover:bg-card text-foreground font-bold flex-shrink-0"
            aria-label={`Remove ${label}`}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
