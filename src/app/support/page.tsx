"use client";

import React, { useState } from "react";
import { LifeBuoy, Send } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { SupportTicket } from "@/types/archflow";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/states";
import { formatDateTime } from "@/lib/utils";

export default function HelpSupportPage() {
  const { currentUser, tickets, createSupportTicket } = useArchFlow();
  const [category, setCategory] = useState<SupportTicket["category"]>("Technical Issue");
  const [priority, setPriority] = useState<SupportTicket["priority"]>("medium");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    createSupportTicket({
      userId: currentUser?.id ?? "USR-001",
      userName: currentUser?.name ?? "User",
      category,
      priority,
      subject,
      description,
    });
    setSubject("");
    setDescription("");
  };

  return (
    <AppShell>
      <PageHeader
        title="Help & Support"
        description="Browse platform guides, submit support tickets, and track resolution status."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LifeBuoy className="h-4 w-4 text-[#17365D]" />
              Submit a Support Ticket
            </CardTitle>
            <CardDescription>Our technical support team responds within 4 business hours.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Category</FieldLabel>
                  <Select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SupportTicket["category"])}
                  >
                    <option value="Technical Issue">Technical Issue</option>
                    <option value="Access & Roles">Access & Roles</option>
                    <option value="Drawing Viewer">Drawing Viewer</option>
                    <option value="Billing & Org">Billing & Org</option>
                    <option value="General">General</option>
                  </Select>
                </div>
                <div>
                  <FieldLabel>Priority</FieldLabel>
                  <Select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as SupportTicket["priority"])}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </Select>
                </div>
              </div>
              <div>
                <FieldLabel required>Subject</FieldLabel>
                <Input value={subject} onChange={(e) => setSubject(e.target.value)} required />
              </div>
              <div>
                <FieldLabel required>Description</FieldLabel>
                <Textarea value={description} onChange={(e) => setDescription(e.target.value)} required />
              </div>
              <Button type="submit">
                <Send className="h-4 w-4" /> Submit Ticket
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your Support Tickets ({tickets.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tickets.map((t) => (
              <div key={t.id} className="rounded-[10px] border border-[#E2E8F0] p-3.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#476B91]">{t.referenceCode}</span>
                  <StatusBadge status={t.status} />
                </div>
                <div className="mt-1 font-semibold text-[#172033]">{t.subject}</div>
                <p className="mt-1 text-xs text-[#5A677D]">{t.description}</p>
                <div className="mt-2 text-[11px] text-[#5A677D]">
                  {t.category} • {formatDateTime(t.createdAt)}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
