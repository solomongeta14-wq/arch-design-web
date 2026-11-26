"use client";

import React, { useState } from "react";
import { CheckCircle2, Settings } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldLabel, Input, Select } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/states";

export default function SystemSettingsPage() {
  const [projectPrefix, setProjectPrefix] = useState("PRJ-2026-");
  const [retentionYears, setRetentionYears] = useState("10");
  const [enforceSeparation, setEnforceSeparation] = useState(true);
  const [requireNotesOnReject, setRequireNotesOnReject] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <AppShell>
      <PageHeader
        title="System & Organization Settings"
        description="Configure project numbering, document retention, approval workflow rules, and security."
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-[#17365D]" />
            Governance & Workflow Configuration
          </CardTitle>
          <CardDescription>Changes are permission-controlled and recorded in the audit log.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            {saved && (
              <div className="flex items-center gap-2 rounded-[10px] border border-green-200 bg-green-50 p-3 text-xs text-[#15803D]">
                <CheckCircle2 className="h-4 w-4" /> Settings saved.
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel>Project Numbering Prefix</FieldLabel>
                <Input value={projectPrefix} onChange={(e) => setProjectPrefix(e.target.value)} />
              </div>
              <div>
                <FieldLabel>Document Retention Policy (Years)</FieldLabel>
                <Select value={retentionYears} onChange={(e) => setRetentionYears(e.target.value)}>
                  <option value="5">5 Years</option>
                  <option value="10">10 Years (ISO 19650 Standard)</option>
                  <option value="25">25 Years (Civic Infrastructure)</option>
                </Select>
              </div>
            </div>

            <label className="flex items-center justify-between rounded-[10px] border border-[#E2E8F0] p-3 text-sm">
              <span>Enforce Separation of Duties (Submitter ≠ Approver)</span>
              <input
                type="checkbox"
                checked={enforceSeparation}
                onChange={(e) => setEnforceSeparation(e.target.checked)}
                className="h-4 w-4 accent-[#17365D]"
              />
            </label>

            <label className="flex items-center justify-between rounded-[10px] border border-[#E2E8F0] p-3 text-sm">
              <span>Require Decision Notes on Rejection / Revision Request</span>
              <input
                type="checkbox"
                checked={requireNotesOnReject}
                onChange={(e) => setRequireNotesOnReject(e.target.checked)}
                className="h-4 w-4 accent-[#17365D]"
              />
            </label>

            <Button type="submit">Save Configuration</Button>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
