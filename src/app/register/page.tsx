"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, CheckCircle2, Compass, Upload } from "lucide-react";
import { useArchFlow } from "@/lib/store";
import { Organization } from "@/types/archflow";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldLabel, Input, Select } from "@/components/ui/input";
import { ErrorBanner } from "@/components/ui/states";

export default function RegisterOrganizationPage() {
  const router = useRouter();
  const { registerOrganization } = useArchFlow();

  const [orgName, setOrgName] = useState("");
  const [orgType, setOrgType] = useState<Organization["type"]>("Architecture Firm");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [address, setAddress] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [docName, setDocName] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!orgName.trim() || !licenseNumber.trim() || !adminName.trim() || !adminEmail.trim()) {
      setError("Please complete all required organization and administrator fields.");
      return;
    }
    registerOrganization({
      orgName,
      orgType,
      licenseNumber,
      address,
      contactEmail: contactEmail || adminEmail,
      phone,
      adminName,
      adminEmail,
    });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-8 pb-8">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#15803D]" />
            <h1 className="mt-4 text-xl font-bold text-[#172033]">Organization Submitted</h1>
            <p className="mt-2 text-sm text-[#5A677D]">
              <strong>{orgName}</strong> has been registered and queued for Super Administrator verification.
              You are now signed in as the Organization Administrator.
            </p>
            <Button className="mt-6 w-full" onClick={() => router.push("/dashboard")}>
              Enter Workspace
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] py-10 px-4">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#17365D] text-white">
              <Compass className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold text-[#17365D]">ARCHFLOW</span>
          </Link>
          <Link href="/login" className="text-sm font-medium text-[#476B91] hover:underline">
            Already registered? Sign In
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#17365D]" />
              Organization Registration & Onboarding
            </CardTitle>
            <CardDescription>
              Register your architecture firm, engineering consultancy, or client enterprise.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && <ErrorBanner message={error} />}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <FieldLabel required>Organization Name</FieldLabel>
                  <Input
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="e.g. Skyline Structural Group"
                    required
                  />
                </div>
                <div>
                  <FieldLabel required>Organization Type</FieldLabel>
                  <Select
                    value={orgType}
                    onChange={(e) => setOrgType(e.target.value as Organization["type"])}
                  >
                    <option value="Architecture Firm">Architecture Firm</option>
                    <option value="Engineering Consultancy">Engineering Consultancy</option>
                    <option value="Client Enterprise">Client Enterprise</option>
                    <option value="Regulatory Body">Regulatory Body</option>
                  </Select>
                </div>
                <div>
                  <FieldLabel required>Professional License / Reg. No.</FieldLabel>
                  <Input
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder="e.g. AIA-LIC-92011"
                    required
                  />
                </div>
                <div>
                  <FieldLabel>Phone Number</FieldLabel>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (415) 555-0190"
                  />
                </div>
              </div>

              <div>
                <FieldLabel>Office Address</FieldLabel>
                <Input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, Suite, City, State"
                />
              </div>

              <div className="border-t border-[#E2E8F0] pt-4">
                <h3 className="text-sm font-semibold text-[#172033] mb-3">Primary Administrator Account</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <FieldLabel required>Full Name</FieldLabel>
                    <Input
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      placeholder="Alex Morgan"
                      required
                    />
                  </div>
                  <div>
                    <FieldLabel required>Work Email</FieldLabel>
                    <Input
                      type="email"
                      value={adminEmail}
                      onChange={(e) => {
                        setAdminEmail(e.target.value);
                        if (!contactEmail) setContactEmail(e.target.value);
                      }}
                      placeholder="alex@firm.com"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-[10px] border border-dashed border-[#CBD5E1] bg-[#F5F7FA] p-4">
                <FieldLabel>Supporting Registration / License Document (PDF/PNG)</FieldLabel>
                <label className="mt-1 flex cursor-pointer items-center gap-3 text-sm text-[#476B91]">
                  <Upload className="h-4 w-4" />
                  <span>{docName || "Choose verification file (optional in demo)..."}</span>
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) => setDocName(e.target.files?.[0]?.name ?? "")}
                  />
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Link href="/">
                  <Button type="button" variant="outline">Cancel</Button>
                </Link>
                <Button type="submit">Submit Organization for Verification</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
