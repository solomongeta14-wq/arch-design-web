"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, Eye, EyeOff, KeyRound } from "lucide-react";
import { useArchFlow } from "@/lib/store";
import { ROLE_META } from "@/lib/rbac";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldLabel, Input } from "@/components/ui/input";
import { ErrorBanner } from "@/components/ui/states";
import { Dialog } from "@/components/ui/dialog";

export default function LoginPage() {
  const router = useRouter();
  const { login, users, loginAsRole } = useArchFlow();
  const [email, setEmail] = useState("elena.vance@archflow.io");
  const [password, setPassword] = useState("DemoPass2026!");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Please enter both your email address and password.");
      return;
    }
    const res = login(email);
    if (!res.ok) {
      setError(res.error ?? "Authentication failed.");
      return;
    }
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col items-center justify-center p-4">
      <div className="mb-6 flex items-center gap-2.5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#17365D] text-white">
            <Compass className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-xl font-bold tracking-tight text-[#17365D]">ARCHFLOW</span>
            <span className="block text-xs text-[#476B91]">Design Approval System</span>
          </div>
        </Link>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Sign in to your workspace</CardTitle>
          <CardDescription>Enter your credentials or select a demo role below.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <ErrorBanner message={error} />}

            <div>
              <FieldLabel required htmlFor="login-email">Email Address</FieldLabel>
              <Input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@organization.com"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="text-sm font-medium text-[#172033]">
                  Password <span className="text-[#DC2626]">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-xs font-medium text-[#476B91] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-[#172033]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-[#5A677D]">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded border-[#E2E8F0] accent-[#17365D]"
              />
              Remember this device for 30 days
            </label>

            <Button type="submit" className="w-full">Sign In</Button>
          </form>

          <div className="mt-6 border-t border-[#E2E8F0] pt-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#5A677D]">
              Quick Demo Role Sign-In
            </div>
            <div className="grid grid-cols-2 gap-2">
              {users.slice(0, 8).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    loginAsRole(u.role);
                    router.push("/dashboard");
                  }}
                  className="rounded-[8px] border border-[#E2E8F0] bg-[#F5F7FA] px-2.5 py-1.5 text-left text-xs hover:border-[#17365D] hover:bg-white transition-colors"
                >
                  <div className="font-semibold text-[#172033] truncate">{ROLE_META[u.role].shortLabel}</div>
                  <div className="text-[10px] text-[#5A677D] truncate">{u.name}</div>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-[#5A677D]">
            New firm or client?{" "}
            <Link href="/register" className="font-semibold text-[#17365D] hover:underline">
              Register an organization
            </Link>
          </p>
        </CardContent>
      </Card>

      <Dialog
        open={forgotOpen}
        onClose={() => {
          setForgotOpen(false);
          setResetSent(false);
        }}
        title="Reset Password"
        description="We will send a secure password reset link to your registered email."
      >
        {resetSent ? (
          <div className="space-y-4 text-center py-2">
            <KeyRound className="mx-auto h-9 w-9 text-[#15803D]" />
            <p className="text-sm text-[#172033]">
              If an account exists for <strong>{email}</strong>, a reset link has been dispatched.
            </p>
            <Button onClick={() => setForgotOpen(false)}>Back to Sign In</Button>
          </div>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setResetSent(true);
            }}
          >
            <div>
              <FieldLabel required>Account Email</FieldLabel>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setForgotOpen(false)}>Cancel</Button>
              <Button type="submit">Send Reset Link</Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
