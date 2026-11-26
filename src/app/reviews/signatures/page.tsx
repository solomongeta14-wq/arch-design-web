"use client";

import React, { useState } from "react";
import { CheckCircle2, FileSignature, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useArchFlow } from "@/lib/store";
import { PERMISSIONS } from "@/lib/rbac";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/states";
import { formatDateTime } from "@/lib/utils";

export default function DocumentSignaturesPage() {
  const { currentUser, signatures, signDocument } = useArchFlow();
  const [message, setMessage] = useState("");
  const canSign = currentUser ? PERMISSIONS.canSignDocuments(currentUser.role) : false;

  const handleSign = (id: string) => {
    const res = signDocument(id);
    if (res.ok) {
      setMessage("Cryptographic PKI signature applied and verification reference recorded.");
    }
  };

  return (
    <AppShell>
      <PageHeader
        title="Document Signature & Verification"
        description="Manage authorized cryptographic signing of approved documents."
      />

      <div className="mb-6 flex items-start gap-3 rounded-[12px] border border-amber-200 bg-amber-50 p-4 text-xs text-[#92400E]">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-[#D97706]" />
        <div>
          <strong>Compliance Notice:</strong> A pasted or drawn signature image is not a verified
          digital signature. Production deployments integrate with a trusted PKI/e-signature provider
          (e.g., DocuSign, Adobe Sign, or qualified X.509 certificate authority).
        </div>
      </div>

      {message && (
        <div className="mb-4 flex items-center gap-2 rounded-[10px] border border-green-200 bg-green-50 p-3 text-sm text-[#15803D]">
          <CheckCircle2 className="h-4 w-4" /> {message}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {signatures.map((sig) => (
          <Card key={sig.id}>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <FileSignature className="h-4 w-4 text-[#17365D]" />
                  {sig.documentTitle}
                </CardTitle>
                <StatusBadge status={sig.status} />
              </div>
              <CardDescription>
                {sig.projectId} • Provider: {sig.signingProvider}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-[#5A677D]">
              <div><strong className="text-[#172033]">Signatory:</strong> {sig.signatoryName} ({sig.signatoryTitle})</div>
              {sig.verificationRef && (
                <div><strong className="text-[#172033]">Verification Ref:</strong> <span className="font-mono">{sig.verificationRef}</span></div>
              )}
              {sig.signedAt && (
                <div><strong className="text-[#172033]">Signed At:</strong> {formatDateTime(sig.signedAt)}</div>
              )}
              {sig.status === "pending" && canSign && (
                <Button size="sm" onClick={() => handleSign(sig.id)}>
                  Sign with PKI Certificate
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
