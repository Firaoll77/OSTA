'use client';

import { useState } from 'react';
import Link from 'next/link';

interface PlacementDossierPreviewProps {
  applicationsOpen: boolean;
  loading: boolean;
}

const STAGES = [
  {
    id: 'submitted',
    code: '01',
    label: 'Student Submission',
    actor: 'Applicant',
    duration: 'Day 0',
    note: 'Student ID and official university recommendation letter uploaded and checksum-verified.',
    statusText: 'Verified',
  },
  {
    id: 'university',
    code: '02',
    label: 'University Endorsement',
    actor: 'Registrar / Dean',
    duration: '3–7 days',
    note: 'Sending university confirms enrollment status and approves the requested internship term.',
    statusText: 'Endorsed',
  },
  {
    id: 'osta',
    code: '03',
    label: 'OSTA Placement',
    actor: 'OSTA Directorate',
    duration: '5–10 days',
    note: 'OSTA assigns the technical directorate and issues a signed placement letter in your dashboard.',
    statusText: 'Ready to Issue',
  },
] as const;

export default function PlacementDossierPreview({
  applicationsOpen,
  loading,
}: PlacementDossierPreviewProps) {
  const [activeStage, setActiveStage] = useState<number>(1);
  const current = STAGES[activeStage];

  return (
    <div className="rounded-t-xl border border-b-0 border-border bg-card">
      {/* Top Dossier Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-medium tracking-wider text-foreground">
            OSTA-INT-2025-0418
          </span>
          <span className="text-xs text-muted-foreground">Sample Placement Dossier</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              applicationsOpen ? 'bg-[#00a76f]' : 'bg-muted-foreground'
            }`}
          />
          <span className="text-foreground">
            {loading ? 'Checking intake…' : applicationsOpen ? 'Intake Open' : 'Intake Closed'}
          </span>
        </div>
      </div>

      {/* Main Dossier Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Interactive 3-Stage Pipeline */}
        <div className="border-b border-border p-5 lg:col-span-7 lg:border-b-0 lg:border-r">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Review Pipeline
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              Select a stage to inspect
            </span>
          </div>

          <div className="space-y-2">
            {STAGES.map((stage, idx) => {
              const isSelected = activeStage === idx;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStage(idx)}
                  className={`flex w-full items-center justify-between rounded-md border px-3.5 py-2.5 text-left transition-colors ${
                    isSelected
                      ? 'border-primary/40 bg-primary/[0.04] text-foreground'
                      : 'border-border bg-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-muted-foreground">{stage.code}</span>
                    <span className="text-sm font-medium text-foreground">{stage.label}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
                      {stage.duration}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-medium ${
                        isSelected
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {stage.statusText}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-md bg-muted/70 px-3.5 py-2.5 text-xs leading-relaxed text-foreground">
            <span className="font-medium">{current.actor}:</span> {current.note}
          </div>
        </div>

        {/* Right: Required Documents & Live Intake Snapshot */}
        <div className="flex flex-col justify-between p-5 lg:col-span-5">
          <div>
            <div className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Required Dossier Files
            </div>
            <ul className="divide-y divide-border text-sm">
              <li className="flex items-center justify-between py-2">
                <span className="text-foreground">University Student ID</span>
                <span className="font-mono text-xs text-[#00a76f]">Required</span>
              </li>
              <li className="flex items-center justify-between py-2">
                <span className="text-foreground">Official University Letter</span>
                <span className="font-mono text-xs text-[#00a76f]">Required</span>
              </li>
              <li className="flex items-center justify-between py-2">
                <span className="text-foreground">Curriculum Vitae (PDF)</span>
                <span className="font-mono text-xs text-muted-foreground">Optional</span>
              </li>
            </ul>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs">
            <div>
              <div className="text-muted-foreground">Placement Output</div>
              <div className="font-mono font-medium text-foreground">
                Signed OSTA Letter
              </div>
            </div>
            <Link
              href="/track"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Track ID →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
