"use client";

import React, { useState } from "react";
import { CheckCircle2, KeyRound } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { ROLE_META } from "@/lib/rbac";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldLabel, Input } from "@/components/ui/input";
import { Dialog } from "@/components/ui/dialog";
import { PageHeader } from "@/components/ui/states";

export default function UserProfilePage() {
  const { currentUser, assignments, updateProfile } = useArchFlow();
  const [name, setName] = useState(currentUser?.name ?? "");
  const [phone, setPhone] = useState(currentUser?.phone ?? "");
  const [title, setTitle] = useState(currentUser?.title ?? "");
  const [qualifications, setQualifications] = useState(currentUser?.qualifications ?? "");
  const [licenseNumber, setLicenseNumber] = useState(currentUser?.licenseNumber ?? "");
  const [saved, setSaved] = useState(false);
  const [pwdOpen, setPwdOpen] = useState(false);

  if (!currentUser) return null;
  const myAssignments = assignments.filter((a) => a.userId === currentUser.id);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, phone, title, qualifications, licenseNumber });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <AppShell>
      <PageHeader
        title="My Profile"
        description="Manage your professional credentials, license details, and account security."
        actions={
          <Button variant="outline" size="sm" onClick={() => setPwdOpen(true)}>
            <KeyRound className="h-4 w-4" /> Change Password
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Account & Professional Details</CardTitle>
            <CardDescription>Role: {ROLE_META[currentUser.role].label} • {currentUser.organizationName}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              {saved && (
                <div className="flex items-center gap-2 rounded-[10px] border border-green-200 bg-green-50 p-3 text-xs text-[#15803D]">
                  <CheckCircle2 className="h-4 w-4" /> Profile updated successfully.
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <FieldLabel required>Full Name</FieldLabel>
                  <Input value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div>
                  <FieldLabel>Email Address</FieldLabel>
                  <Input value={currentUser.email} disabled />
                </div>
                <div>
                  <FieldLabel>Professional Title</FieldLabel>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div>
                  <FieldLabel>Phone</FieldLabel>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div>
                  <FieldLabel>License Number</FieldLabel>
                  <Input value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} />
                </div>
                <div>
                  <FieldLabel>Qualifications</FieldLabel>
                  <Input value={qualifications} onChange={(e) => setQualifications(e.target.value)} />
                </div>
              </div>
              <Button type="submit">Save Profile Changes</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Assigned Projects ({myAssignments.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {myAssignments.length === 0 ? (
              <p className="text-[#5A677D]">No direct project assignments for this role.</p>
            ) : (
              myAssignments.map((a) => (
                <div key={a.id} className="rounded-[10px] border border-[#E2E8F0] p-3">
                  <div className="font-mono font-semibold text-[#17365D]">{a.projectId}</div>
                  <div className="text-[#5A677D]">{a.roleLabel} • {a.allocationPercent}%</div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={pwdOpen} onClose={() => setPwdOpen(false)} title="Change Password">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setPwdOpen(false);
          }}
        >
          <div>
            <FieldLabel required>Current Password</FieldLabel>
            <Input type="password" required />
          </div>
          <div>
            <FieldLabel required>New Password</FieldLabel>
            <Input type="password" required />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setPwdOpen(false)}>Cancel</Button>
            <Button type="submit">Update Password</Button>
          </div>
        </form>
      </Dialog>
    </AppShell>
  );
}
