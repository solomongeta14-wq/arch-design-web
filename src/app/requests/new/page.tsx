"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, Save, Send } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { Discipline } from "@/types/archflow";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/input";
import { ErrorBanner, PageHeader } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/badge";

const ALL_DISCIPLINES: Discipline[] = [
  "Architectural",
  "Structural",
  "Electrical",
  "Mechanical",
  "Civil",
  "Landscape",
];

export default function NewProjectRequestPage() {
  const router = useRouter();
  const { currentUser, requests, createProjectRequest } = useArchFlow();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [title, setTitle] = useState("");
  const [buildingType, setBuildingType] = useState("Civic & Cultural");
  const [siteLocation, setSiteLocation] = useState("");
  const [grossAreaSqm, setGrossAreaSqm] = useState("4500");
  const [disciplines, setDisciplines] = useState<Discipline[]>(["Architectural", "Structural"]);
  const [budgetUsd, setBudgetUsd] = useState("12000000");
  const [targetDate, setTargetDate] = useState("2027-08-30");
  const [description, setDescription] = useState("");
  const [attachments, setAttachments] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [createdRef, setCreatedRef] = useState("");

  const toggleDiscipline = (d: Discipline) => {
    setDisciplines((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  const handleNext = () => {
    setError("");
    if (step === 1 && (!title.trim() || !siteLocation.trim())) {
      setError("Project title and site location are required.");
      return;
    }
    if (step === 2 && disciplines.length === 0) {
      setError("Select at least one engineering or architectural discipline.");
      return;
    }
    setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : s));
  };

  const submitRequest = (status: "draft" | "submitted") => {
    setError("");
    if (!title.trim() || !siteLocation.trim()) {
      setError("Please complete project title and site location.");
      return;
    }
    const req = createProjectRequest({
      title,
      clientId: currentUser?.id ?? "USR-008",
      clientName: currentUser?.organizationName ?? "Client Enterprise",
      buildingType,
      siteLocation,
      grossAreaSqm: Number(grossAreaSqm) || 0,
      disciplines,
      budgetUsd: Number(budgetUsd) || 0,
      targetDate,
      description,
      attachments,
      status,
    });
    setCreatedRef(req.referenceCode);
  };

  return (
    <AppShell>
      <PageHeader
        title="New Project Request"
        description="Submit a structured project brief with disciplines, budget, target dates, and site documents."
      />

      {createdRef ? (
        <Card className="max-w-xl mx-auto text-center">
          <CardContent className="pt-8 pb-8">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#15803D]" />
            <h2 className="mt-4 text-xl font-bold text-[#172033]">Request Recorded</h2>
            <p className="mt-2 text-sm text-[#5A677D]">
              Reference Code: <strong className="font-mono text-[#17365D]">{createdRef}</strong>
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button variant="outline" onClick={() => router.push("/dashboard")}>
                Return to Dashboard
              </Button>
              <Button onClick={() => { setCreatedRef(""); setStep(1); setTitle(""); }}>
                Create Another Request
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Step {step} of 4</CardTitle>
                  <CardDescription>
                    {step === 1 && "Project details, site location & building dimensions"}
                    {step === 2 && "Required architectural & engineering disciplines"}
                    {step === 3 && "Budget, target schedule & supporting site files"}
                    {step === 4 && "Review before submitting"}
                  </CardDescription>
                </div>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4].map((n) => (
                    <span
                      key={n}
                      className={`h-2 w-8 rounded-full ${n <= step ? "bg-[#17365D]" : "bg-slate-200"}`}
                    />
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && <ErrorBanner message={error} />}

              {step === 1 && (
                <>
                  <div>
                    <FieldLabel required>Project Title</FieldLabel>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Pacific Marine Research Center"
                      required
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <FieldLabel required>Building Type</FieldLabel>
                      <Select value={buildingType} onChange={(e) => setBuildingType(e.target.value)}>
                        <option>Civic & Cultural</option>
                        <option>Commercial & Office</option>
                        <option>Healthcare</option>
                        <option>Education</option>
                        <option>Infrastructure & Transit</option>
                        <option>Residential Mixed-Use</option>
                      </Select>
                    </div>
                    <div>
                      <FieldLabel>Gross Floor Area (m²)</FieldLabel>
                      <Input
                        type="number"
                        value={grossAreaSqm}
                        onChange={(e) => setGrossAreaSqm(e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <FieldLabel required>Site Location</FieldLabel>
                    <Input
                      value={siteLocation}
                      onChange={(e) => setSiteLocation(e.target.value)}
                      placeholder="City, State / Parcel ID"
                      required
                    />
                  </div>
                  <div>
                    <FieldLabel>Scope Summary</FieldLabel>
                    <Textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe program goals, sustainability targets, and site constraints..."
                    />
                  </div>
                </>
              )}

              {step === 2 && (
                <div>
                  <FieldLabel required>Select Required Disciplines</FieldLabel>
                  <div className="grid gap-3 sm:grid-cols-2 mt-2">
                    {ALL_DISCIPLINES.map((d) => {
                      const active = disciplines.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => toggleDiscipline(d)}
                          className={`rounded-[10px] border p-3 text-left text-sm font-medium transition-colors ${
                            active
                              ? "border-[#17365D] bg-[#17365D]/5 text-[#17365D]"
                              : "border-[#E2E8F0] bg-white text-[#5A677D]"
                          }`}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 3 && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <FieldLabel>Estimated Budget (USD)</FieldLabel>
                      <Input
                        type="number"
                        value={budgetUsd}
                        onChange={(e) => setBudgetUsd(e.target.value)}
                      />
                    </div>
                    <div>
                      <FieldLabel required>Target Completion Date</FieldLabel>
                      <Input
                        type="date"
                        value={targetDate}
                        onChange={(e) => setTargetDate(e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <FieldLabel>Site Plans, Surveys & Supporting Documents</FieldLabel>
                    <input
                      type="file"
                      multiple
                      onChange={(e) => {
                        const names = Array.from(e.target.files ?? []).map((f) => f.name);
                        setAttachments((prev) => [...prev, ...names]);
                      }}
                      className="block w-full text-sm text-[#5A677D] file:mr-4 file:rounded-[8px] file:border-0 file:bg-[#17365D] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white"
                    />
                    {attachments.length > 0 && (
                      <ul className="mt-2 space-y-1 text-xs text-[#172033]">
                        {attachments.map((a, idx) => (
                          <li key={idx} className="flex items-center gap-1.5">
                            <FileText className="h-3.5 w-3.5 text-[#476B91]" /> {a}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              )}

              {step === 4 && (
                <div className="space-y-3 rounded-[10px] bg-[#F5F7FA] p-4 text-sm">
                  <div><strong>Title:</strong> {title}</div>
                  <div><strong>Type & Area:</strong> {buildingType} • {grossAreaSqm} m²</div>
                  <div><strong>Site:</strong> {siteLocation}</div>
                  <div><strong>Disciplines:</strong> {disciplines.join(", ")}</div>
                  <div><strong>Budget:</strong> ${Number(budgetUsd).toLocaleString()}</div>
                  <div><strong>Target Date:</strong> {targetDate}</div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-4">
                <div>
                  {step > 1 && (
                    <Button type="button" variant="outline" onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}>
                      Previous
                    </Button>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => submitRequest("draft")}>
                    <Save className="h-4 w-4" /> Save Draft
                  </Button>
                  {step < 4 ? (
                    <Button type="button" onClick={handleNext}>
                      Continue
                    </Button>
                  ) : (
                    <Button type="button" onClick={() => submitRequest("submitted")}>
                      <Send className="h-4 w-4" /> Submit Request
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Requests</CardTitle>
              <CardDescription>Track submitted and draft project requests.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {requests.map((r) => (
                <div key={r.id} className="rounded-[10px] border border-[#E2E8F0] p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-semibold text-[#476B91]">{r.referenceCode}</span>
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#172033]">{r.title}</div>
                  <div className="text-xs text-[#5A677D]">{r.siteLocation}</div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
