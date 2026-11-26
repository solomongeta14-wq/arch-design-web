"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileCheck2,
  GitBranch,
  Layers,
  Lock,
  MessageSquareText,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { FieldLabel, Input, Textarea } from "@/components/ui/input";

const WORKFLOW_STEPS = [
  { step: "01", title: "Client Request", desc: "Submit project brief, site info, disciplines & budget." },
  { step: "02", title: "Team Assignment", desc: "PM assigns licensed architects, engineers & reviewers." },
  { step: "03", title: "Immutable Revisions", desc: "Upload PDF/CAD drawings; prior versions are never overwritten." },
  { step: "04", title: "Technical Review", desc: "Reviewers pin comments directly to exact drawing versions." },
  { step: "05", title: "Formal Approval & Sign", desc: "Approving officers decide & sign with verified PKI audit trail." },
];

const FAQS = [
  {
    q: "How does ArchFlow protect drawing version integrity?",
    a: "Every uploaded revision is stored as a separate immutable record with a SHA-256 hash. Approved versions are locked against editing, and comments are bound to the exact version under review.",
  },
  {
    q: "Can a designer approve their own drawing submission?",
    a: "No. ArchFlow enforces separation of duties: the submitter of a drawing version cannot issue a formal approval or rejection decision on that submission.",
  },
  {
    q: "What file formats are supported for drawing preview?",
    a: "PDF and raster images preview natively in the browser. DWG and DXF CAD files are stored with full metadata and version history, with CAD viewer/conversion service integration.",
  },
];

export default function PublicLandingPage() {
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoSent, setDemoSent] = useState(false);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172033]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#17365D] text-white">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-[#17365D]">ARCHFLOW</span>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5A677D]">
            <a href="#features" className="hover:text-[#17365D]">Features</a>
            <a href="#workflow" className="hover:text-[#17365D]">Workflow</a>
            <a href="#faq" className="hover:text-[#17365D]">FAQs</a>
            <a href="#contact" className="hover:text-[#17365D]">Contact</a>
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
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#17365D]/20 bg-[#17365D]/5 px-3 py-1 text-xs font-semibold text-[#17365D]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Architecture & Engineering Design Approval Platform
              </div>
              <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#172033] sm:text-5xl">
                Immutable drawing revisions & traceable approvals.
              </h1>
              <p className="mt-4 text-lg text-[#5A677D] leading-relaxed">
                ArchFlow replaces scattered email threads and generic file portals with a structured,
                role-based workflow—from client project request through technical review, formal
                sign-off, and controlled archiving.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/dashboard">
                  <Button size="lg">
                    Explore Live Workspace
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Button variant="outline" size="lg" onClick={() => setDemoOpen(true)}>
                  Request a Demo
                </Button>
              </div>
            </div>

            <div className="rounded-[12px] border border-[#E2E8F0] bg-[#F5F7FA] p-6 shadow-sm">
              <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-5">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                  <div>
                    <div className="text-xs font-semibold text-[#476B91]">PRJ-2026-001 • ARCHITECTURAL</div>
                    <div className="text-sm font-bold text-[#172033]">A-101 Level 01 Floor Plan</div>
                  </div>
                  <span className="rounded-full bg-green-50 border border-green-200 px-2.5 py-0.5 text-xs font-medium text-[#15803D]">
                    v2.0 Traceable
                  </span>
                </div>
                <div className="mt-4 space-y-2.5 text-xs text-[#5A677D]">
                  <div className="flex items-center justify-between rounded-lg bg-[#F5F7FA] px-3 py-2">
                    <span className="font-medium text-[#172033]">v2.0 • Egress corridor update</span>
                    <span className="text-[#15803D] font-semibold">Recommended Approve</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-[#F5F7FA] px-3 py-2 opacity-75">
                    <span>v1.0 • Initial schematic issue</span>
                    <span className="inline-flex items-center gap-1 text-slate-600">
                      <Lock className="h-3 w-3" /> Superseded & Locked
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-[#172033] sm:text-3xl">Built for Multi-Organization Delivery</h2>
          <p className="mt-2 text-sm text-[#5A677D]">
            Every module is engineered around ISO-style document control, separation of duties, and auditability.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Layers, title: "Project Management", desc: "Client requests, project register, team assignments, milestones & Kanban tasks." },
            { icon: GitBranch, title: "Immutable Versions", desc: "Every revision is stored separately with SHA-256 hash and locked on approval." },
            { icon: MessageSquareText, title: "Version-Bound Review", desc: "Technical comments & canvas pins stay tied to the exact submitted version." },
            { icon: FileCheck2, title: "Verified Approvals", desc: "Formal decisions, PKI signature tracking, controlled archive & audit trail." },
          ].map((f) => (
            <Card key={f.title}>
              <CardContent className="pt-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#17365D]/10 text-[#17365D]">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#172033]">{f.title}</h3>
                <p className="mt-1.5 text-sm text-[#5A677D]">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="border-y border-[#E2E8F0] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-[#172033] text-center">End-to-End Approval Workflow</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {WORKFLOW_STEPS.map((w) => (
              <div key={w.step} className="rounded-[12px] border border-[#E2E8F0] bg-[#F5F7FA] p-4">
                <div className="text-xs font-bold text-[#476B91]">STEP {w.step}</div>
                <div className="mt-1 text-sm font-semibold text-[#172033]">{w.title}</div>
                <p className="mt-1.5 text-xs text-[#5A677D]">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-bold text-[#172033] text-center">Frequently Asked Questions</h2>
        <div className="mt-8 space-y-4">
          {FAQS.map((item) => (
            <Card key={item.q}>
              <CardContent className="pt-5">
                <h3 className="text-sm font-semibold text-[#172033]">{item.q}</h3>
                <p className="mt-1.5 text-sm text-[#5A677D]">{item.a}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="border-t border-[#E2E8F0] bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 text-sm text-[#5A677D]">
          <div className="flex items-center gap-2 font-semibold text-[#17365D]">
            <Compass className="h-4 w-4" />
            ArchFlow • Architecture & Engineering Design Approval System
          </div>
          <div>Support: support@archflow.io • +1 (415) 555-0199</div>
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
