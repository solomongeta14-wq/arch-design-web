"use client";

import React, { useState } from "react";
import { Trash2, UserPlus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { Discipline } from "@/types/archflow";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldLabel, Input, Select } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/states";
import { Badge } from "@/components/ui/badge";

export default function TeamAssignmentsPage() {
  const { projects, users, assignments, assignTeamMember, removeTeamAssignment } = useArchFlow();
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "");
  const [userId, setUserId] = useState(users[3]?.id ?? "");
  const [roleLabel, setRoleLabel] = useState("Architectural Designer");
  const [discipline, setDiscipline] = useState<Discipline | "Management" | "Document Control">("Architectural");
  const [allocationPercent, setAllocationPercent] = useState("40");

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId || !userId) return;
    assignTeamMember({
      projectId,
      userId,
      roleLabel,
      discipline,
      allocationPercent: Number(allocationPercent) || 25,
    });
  };

  return (
    <AppShell>
      <PageHeader
        title="Team Assignment & Workload"
        description="Assign licensed architects, engineers, reviewers, and document controllers to active projects."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Assign Staff Member</CardTitle>
            <CardDescription>Select project, staff member, and discipline allocation.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAssign} className="space-y-4">
              <div>
                <FieldLabel required>Project</FieldLabel>
                <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.id} — {p.name}</option>
                  ))}
                </Select>
              </div>
              <div>
                <FieldLabel required>Staff Member</FieldLabel>
                <Select value={userId} onChange={(e) => setUserId(e.target.value)}>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name} ({u.title})</option>
                  ))}
                </Select>
              </div>
              <div>
                <FieldLabel required>Project Role</FieldLabel>
                <Input value={roleLabel} onChange={(e) => setRoleLabel(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Discipline</FieldLabel>
                  <Select
                    value={discipline}
                    onChange={(e) => setDiscipline(e.target.value as Discipline | "Management" | "Document Control")}
                  >
                    <option value="Architectural">Architectural</option>
                    <option value="Structural">Structural</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Management">Management</option>
                    <option value="Document Control">Document Control</option>
                  </Select>
                </div>
                <div>
                  <FieldLabel>Allocation (%)</FieldLabel>
                  <Input
                    type="number"
                    min={5}
                    max={100}
                    value={allocationPercent}
                    onChange={(e) => setAllocationPercent(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                <UserPlus className="h-4 w-4" /> Assign to Project
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Staff Directory & Active Assignments</CardTitle>
            <CardDescription>Current workload and license credentials across projects.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {assignments.map((a) => {
              const user = users.find((u) => u.id === a.userId);
              const proj = projects.find((p) => p.id === a.projectId);
              return (
                <div
                  key={a.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[10px] border border-[#E2E8F0] p-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#172033]">{user?.name ?? a.userId}</span>
                      <Badge tone="brand">{a.discipline}</Badge>
                    </div>
                    <div className="text-xs text-[#5A677D] mt-0.5">
                      {proj?.id} • {a.roleLabel} • License: {user?.licenseNumber ?? "N/A"}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-[#17365D]">{a.allocationPercent}%</span>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Remove assignment"
                      onClick={() => removeTeamAssignment(a.id)}
                    >
                      <Trash2 className="h-4 w-4 text-[#DC2626]" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
