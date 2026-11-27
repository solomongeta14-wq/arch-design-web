"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Compass,
  FileCheck2,
  FileSpreadsheet,
  GitBranch,
  Layers,
  Lock,
  MessageSquareText,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { FieldLabel, Input, Textarea } from "@/components/ui/input";

const GOVERNANCE_METRICS = [
  { label: "Role-Based Workspaces", value: "8 Roles", detail: "Strict RBAC & org isolation" },
  { label: "Version Integrity", value: "SHA-256", detail: "Immutable drawing revisions" },
  { label: "Approval Governance", value: "100%", detail: "Enforced separation of duties" },
  { label: "Compliance Ledger", value: "Append-Only", detail: "Version-bound audit trail" },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Client Project Request",
    desc: "Structured intake with site location, gross area, target milestones, and required disciplines.",
  },
  {
    step: "02",
    title: "Team & Role Assignment",
    desc: "Project managers assign licensed architects, engineers, reviewers, and approving officers.",
  },
  {
    step: "03",
    title: "Immutable Drawing Revisions",
    desc: "Upload PDF/CAD sheets with SHA-256 checksums; superseded versions remain locked and intact.",
  },
  {
    step: "04",
    title: "Version-Bound Review",
    desc: "Reviewers place pin comments directly on the exact drawing version and log recommendations.",
  },
  {
    step: "05",
    title: "Formal Approval & Sign-Off",
    desc: "Independent approving officers issue traceable decisions, locking approved drawings for issue.",
  },
];

const ROLE_CARDS = [
  {
    role: "Architect & Engineer",
    badge: "Design Authoring",
    points: ["Unique drawing numbering per discipline", "Non-destructive revision uploads (v1.0 → v2.0)", "Respond to version-pinned review comments"],
  },
  {
    role: "Reviewer & Inspector",
    badge: "Technical QA",
    points: ["Interactive drawing viewer with coordinate pins", "Comments locked to exact drawing versionId", "Structured Approve / Revision recommendations"],
  },
  {
    role: "Approving Officer",
    badge: "Formal Governance",
    points: ["Separation of duties blocks self-approval", "Formal decision records with reference IDs", "PKI signature tracking & locked release"],
  },
];

const FAQS = [
  {
    q: "How does ArchFlow protect drawing version integrity?",
    a: "Every uploaded revision is stored as a separate immutable record with a SHA-256 hash. Approved versions are locked against editing, and comments are bound to the exact version under review.",
  },
  {
    q: "Can a designer approve their own drawing submission?",
    a: "No. ArchFlow enforces separation of duties on both the UI and backend: the submitter of a drawing version cannot issue a formal approval or rejection decision on that submission.",
  },
  {
    q: "How is multi-organization data isolation handled?",
    a: "Projects, drawings, review threads, and controlled archives are scoped to verified organizations, preventing cross-organization exposure of private files or conversations.",
  },
  {
    q: "What file formats are supported for drawing preview?",
    a: "PDF and raster images preview natively in the browser viewer. DWG and DXF CAD files are stored with full metadata, checksums, and immutable version history.",
  },
];

export default function PublicLandingPage() {
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoSent, setDemoSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number>(0);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172033]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#17365D] text-white shadow-xs">
              <Compass className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-[#17365D] leading-none">
                ARCHFLOW
              </span>
              <span className="text-[10px] font-medium uppercase tracking-widest text-[#5A677D] mt-0.5">
                Design Approval System
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A677D]">
            <a href="#features" className="transition-colors hover:text-[#17365D]">Capabilities</a>
            <a href="#roles" className="transition-colors hover:text-[#17365D]">Workspaces</a>
            <a href="#workflow" className="transition-colors hover:text-[#17365D]">Workflow</a>
            <a href="#faq" className="transition-colors hover:text-[#17365D]">FAQs</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link href="/login">
              <Button variant="outline" size="sm">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Register Organization</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section
        className="relative overflow-hidden border-b border-[#E2E8F0] bg-white"
        style={{
          backgroundImage:
            "radial-gradient(#CBD5E1 0.8px, transparent 0.8px)",
          backgroundSize: "24px 24px",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#17365D]/20 bg-[#17365D]/5 px-3.5 py-1.5 text-xs font-semibold text-[#17365D]">
                <ShieldCheck className="h-3.5 w-3.5" />
                ISO-Aligned Architecture & Engineering Governance
              </div>
              <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#172033] sm:text-5xl lg:leading-[1.12]">
                Immutable drawing revisions &amp;{" "}
                <span className="text-[#17365D]">traceable approvals.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base sm:text-lg text-[#5A677D] leading-relaxed">
                ArchFlow replaces scattered email threads and generic file portals with a structured,
                audit-ready approval platform—from client project request through technical review,
                formal sign-off, and controlled archiving.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/dashboard">
                  <Button size="lg" className="shadow-sm">
                    Explore Live Workspace
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Button variant="outline" size="lg" onClick={() => setDemoOpen(true)}>
                  Request Enterprise Demo
                </Button>
                <Link
                  href="/drawings/viewer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#17365D] hover:underline"
                >
                  Inspect Drawing Viewer
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#5A677D]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
                  No overwritten revisions
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
                  Separation of duties enforced
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
                  Organization-level isolation
                </span>
              </div>
            </div>

            {/* Executive Ledger Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-[14px] border border-[#E2E8F0] bg-[#F5F7FA]/90 p-5 shadow-md backdrop-blur-xs">
                <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-5">
                  <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#476B91]">
                        PRJ-2026-001 • ARCHITECTURAL
                      </div>
                      <div className="mt-0.5 text-base font-bold text-[#172033]">
                        A-101 Level 01 Floor Plan
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-[#5A677D]">
                        sha256:8f4e91c0...7b2a9d14
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-[#15803D]">
                      <Sparkles className="h-3 w-3" />
                      v2.0 Active
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between rounded-lg border border-emerald-200/80 bg-emerald-50/50 px-3.5 py-2.5">
                      <div>
                        <div className="font-semibold text-[#172033]">v2.0 • Egress corridor update</div>
                        <div className="text-[11px] text-[#5A677D]">3 version-bound review pins resolved</div>
                      </div>
                      <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-[#15803D] border border-emerald-200">
                        Recommended
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
                      <div>
                        <div className="font-medium text-[#5A677D]">v1.0 • Initial schematic issue</div>
                        <div className="text-[11px] text-[#5A677D]">Preserved in controlled archive</div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600">
                        <Lock className="h-3 w-3" /> Locked
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-3 text-[11px] text-[#5A677D]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#17365D]">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Approving Officer ≠ Submitter
                    </span>
                    <Link href="/reviews/decisions" className="font-semibold text-[#17365D] hover:underline">
                      View Decision Log →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Governance Metrics Strip */}
      <section className="border-b border-[#E2E8F0] bg-[#17365D] text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {GOVERNANCE_METRICS.map((m) => (
              <div key={m.label} className="border-l-2 border-white/25 pl-4">
                <div className="text-2xl font-bold tracking-tight">{m.value}</div>
                <div className="mt-0.5 text-sm font-semibold text-white/90">{m.label}</div>
                <div className="text-xs text-white/70">{m.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-bold uppercase tracking-widest text-[#476B91]">
            Core Architecture
          </div>
          <h2 className="mt-2 text-2xl font-bold text-[#172033] sm:text-3xl">
            Built for Multi-Organization Design Delivery
          </h2>
          <p className="mt-2.5 text-sm text-[#5A677D]">
            Every module is engineered around controlled document numbering, separation of duties,
            and complete auditability.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Layers,
              title: "Project & Team Control",
              desc: "Client project requests, searchable project register, workload allocation, milestones & Kanban tasks.",
            },
            {
              icon: GitBranch,
              title: "Immutable Revisions",
              desc: "Every revision is stored separately with a SHA-256 checksum and permanently locked upon approval.",
            },
            {
              icon: MessageSquareText,
              title: "Version-Bound Review",
              desc: "Canvas comment pins and technical review notes stay strictly tied to the exact versionId.",
            },
            {
              icon: FileCheck2,
              title: "Formal Approvals & Audit",
              desc: "Traceable decision records, PKI signature tracking, controlled archive & CSV analytics export.",
            },
          ].map((f) => (
            <Card key={f.title} className="transition-shadow hover:shadow-md">
              <CardContent className="pt-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#17365D]/10 text-[#17365D]">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#172033]">{f.title}</h3>
                <p className="mt-1.5 text-sm text-[#5A677D] leading-relaxed">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Role-Based Workspaces */}
      <section id="roles" className="border-t border-[#E2E8F0] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#476B91]">
                Role-Aware Security
              </div>
              <h2 className="mt-2 text-2xl font-bold text-[#172033] sm:text-3xl">
                Dedicated Workspaces for Every Stakeholder
              </h2>
            </div>
            <Link href="/dashboard">
              <Button variant="outline" size="sm">
                Switch Roles in Live Demo
                <Users className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {ROLE_CARDS.map((card) => (
              <div
                key={card.role}
                className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-6 transition-colors hover:border-[#17365D]/30"
              >
                <span className="inline-block rounded-md bg-[#17365D]/10 px-2.5 py-1 text-[11px] font-semibold text-[#17365D]">
                  {card.badge}
                </span>
                <h3 className="mt-3 text-lg font-bold text-[#172033]">{card.role}</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#5A677D]">
                  {card.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="border-y border-[#E2E8F0] bg-[#F5F7FA] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <div className="text-xs font-bold uppercase tracking-widest text-[#476B91]">
              Traceable Lifecycle
            </div>
            <h2 className="mt-2 text-2xl font-bold text-[#172033] sm:text-3xl">
              End-to-End Design Approval Workflow
            </h2>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {WORKFLOW_STEPS.map((w) => (
              <div
                key={w.step}
                className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 shadow-2xs"
              >
                <div className="inline-flex h-7 items-center rounded-md bg-[#17365D] px-2.5 text-xs font-bold text-white">
                  STEP {w.step}
                </div>
                <div className="mt-3 text-sm font-bold text-[#172033]">{w.title}</div>
                <p className="mt-1.5 text-xs text-[#5A677D] leading-relaxed">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <div className="text-xs font-bold uppercase tracking-widest text-[#476B91]">
            Governance &amp; Compliance
          </div>
          <h2 className="mt-2 text-2xl font-bold text-[#172033] sm:text-3xl">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-8 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <Card key={item.q} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between px-6 py-4 text-left"
                >
                  <span className="text-sm font-semibold text-[#172033]">{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#5A677D] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <CardContent className="border-t border-[#E2E8F0] pt-4 pb-5">
                    <p className="text-sm text-[#5A677D] leading-relaxed">{item.a}</p>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="border-t border-[#E2E8F0] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 font-bold text-[#17365D]">
                <Compass className="h-5 w-5" />
                ARCHFLOW
              </div>
              <p className="mt-1.5 text-xs text-[#5A677D]">
                Architecture &amp; Engineering Design Approval System • Built for traceable project governance.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#5A677D]">
              <Link href="/dashboard" className="hover:text-[#17365D]">Workspace</Link>
              <Link href="/reports" className="hover:text-[#17365D] inline-flex items-center gap-1">
                <FileSpreadsheet className="h-3.5 w-3.5" /> Reports
              </Link>
              <Link href="/register" className="hover:text-[#17365D] inline-flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" /> Register Firm
              </Link>
              <Link href="/support" className="hover:text-[#17365D]">Support</Link>
            </div>
          </div>
          <div className="mt-8 border-t border-[#E2E8F0] pt-6 flex flex-col sm:flex-row justify-between gap-2 text-[11px] text-[#5A677D]">
            <span>
              Developer: <strong className="text-[#172033]">Solomon Geta</strong> • Phone:{" "}
              <a href="tel:0935528932" className="hover:text-[#17365D] hover:underline">
                0935528932
              </a>{" "}
              • Email:{" "}
              <a href="mailto:solomongeta14@gmail.com" className="hover:text-[#17365D] hover:underline">
                solomongeta14@gmail.com
              </a>
            </span>
            <span>
              Supports professional review workflows; does not replace statutory building permits or legal e-signature requirements.
            </span>
          </div>
        </div>
      </footer>

      <Dialog
        open={demoOpen}
        onClose={() => {
          setDemoOpen(false);
          setDemoSent(false);
        }}
        title="Request an ArchFlow Demo"
        description="Schedule a walkthrough for your architecture or engineering firm."
      >
        {demoSent ? (
          <div className="py-4 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#15803D]" />
            <p className="mt-3 text-sm font-medium text-[#172033]">
              Demo request received! Our onboarding team will contact you shortly.
            </p>
            <Button className="mt-5" onClick={() => setDemoOpen(false)}>Close</Button>
          </div>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setDemoSent(true);
            }}
          >
            <div>
              <FieldLabel required>Organization Name</FieldLabel>
              <Input required placeholder="e.g. Vanguard Architects" />
            </div>
            <div>
              <FieldLabel required>Work Email</FieldLabel>
              <Input type="email" required placeholder="name@firm.com" />
            </div>
            <div>
              <FieldLabel>Project Volume / Notes</FieldLabel>
              <Textarea placeholder="Tell us about your team size and review workflow..." />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDemoOpen(false)}>Cancel</Button>
              <Button type="submit">Submit Request</Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
