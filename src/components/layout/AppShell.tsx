"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Archive,
  BarChart3,
  Bell,
  CalendarRange,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  FilePlus2,
  FileSignature,
  FolderKanban,
  GitBranch,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  MessageSquare,
  RotateCcw,
  ScanEye,
  ScrollText,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { useArchFlow } from "@/lib/store";
import { canAccessRoute, NAVIGATION_GROUPS, ROLE_META } from "@/lib/rbac";
import { UserRole } from "@/types/archflow";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Bell,
  FilePlus2,
  FolderKanban,
  Users,
  Layers,
  ScanEye,
  GitBranch,
  Archive,
  Send,
  ClipboardCheck,
  ShieldCheck,
  FileSignature,
  CalendarRange,
  CheckSquare,
  MessageSquare,
  BarChart3,
  ScrollText,
  Settings,
  UserCircle,
  LifeBuoy,
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, loginAsRole, logout, notifications, resetDemoData, isHydrated } = useArchFlow();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
        <div className="text-sm font-medium text-[#476B91]">Loading ArchFlow Workspace...</div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-[12px] border border-[#E2E8F0] bg-white p-8 shadow-sm">
          <Compass className="mx-auto h-10 w-10 text-[#17365D]" />
          <h1 className="mt-4 text-xl font-bold text-[#172033]">Sign in required</h1>
          <p className="mt-2 text-sm text-[#5A677D]">
            Your session has ended. Please sign in to access your ArchFlow workspace.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login">
              <Button>Go to Sign In</Button>
            </Link>
            <Link href="/">
              <Button variant="outline">Landing Page</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter(
    (n) => !n.read && (n.userId === currentUser.id || currentUser.role === "super_admin")
  ).length;

  const isAuthorized = canAccessRoute(currentUser.role, pathname);
  const roleMeta = ROLE_META[currentUser.role];

  const renderSidebarNav = (isMobile = false) => (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Primary Sidebar Navigation">
      {NAVIGATION_GROUPS.map((group) => {
        const visibleItems = group.items.filter((item) => item.roles.includes(currentUser.role));
        if (visibleItems.length === 0) return null;

        return (
          <div key={group.group}>
            {(!collapsed || isMobile) && (
              <div className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {group.group}
              </div>
            )}
            <ul className="space-y-1">
              {visibleItems.map((item) => {
                const Icon = ICON_MAP[item.iconName] ?? LayoutDashboard;
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => isMobile && setMobileOpen(false)}
                      title={collapsed && !isMobile ? item.label : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-[10px] px-2.5 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-[#17365D] text-white shadow-xs"
                          : "text-slate-600 hover:bg-slate-100 hover:text-[#172033]"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F7FA] text-[#172033]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col border-r border-[#E2E8F0] bg-white transition-all duration-200 shrink-0",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-4">
          <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#17365D] text-white">
              <Compass className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="leading-none">
                <span className="block text-base font-bold tracking-tight text-[#17365D]">ARCHFLOW</span>
                <span className="block text-[10px] font-medium text-[#476B91]">Design Approval</span>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#172033]"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {renderSidebarNav(false)}

        <div className="border-t border-[#E2E8F0] p-3">
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/login");
            }}
            className="flex w-full items-center gap-3 rounded-[10px] px-2.5 py-2 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-[#DC2626]"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-4">
              <Link href="/dashboard" className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#17365D] text-white">
                  <Compass className="h-5 w-5" />
                </div>
                <span className="text-base font-bold text-[#17365D]">ARCHFLOW</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderSidebarNav(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#5A677D]">
              <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 font-medium text-[#D97706]">
                DEMO WORKSPACE
              </span>
              <span className="hidden md:inline">•</span>
              <span className="hidden md:inline truncate max-w-[220px]">{currentUser.organizationName}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Role Switcher for Testing Allowed & Disallowed Roles */}
            <div className="flex items-center gap-2">
              <label htmlFor="role-switcher" className="sr-only">
                Switch active demo role
              </label>
              <select
                id="role-switcher"
                value={currentUser.role}
                onChange={(e) => loginAsRole(e.target.value as UserRole)}
                className="h-8 rounded-[8px] border border-[#E2E8F0] bg-[#F5F7FA] px-2.5 text-xs font-medium text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#17365D]"
              >
                {Object.values(ROLE_META).map((r) => (
                  <option key={r.id} value={r.id}>
                    Role: {r.shortLabel}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={resetDemoData}
              title="Reset demo data"
              aria-label="Reset demo data"
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#E2E8F0] text-slate-500 hover:bg-slate-100 hover:text-[#172033]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <Link
              href="/notifications"
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#E2E8F0] bg-white text-slate-600 hover:bg-slate-50"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>

            <Link
              href="/profile"
              className="flex items-center gap-2.5 rounded-[10px] border border-[#E2E8F0] bg-white py-1 pl-1.5 pr-3 hover:bg-slate-50"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#17365D] text-xs font-semibold text-white">
                {currentUser.avatarInitials}
              </div>
              <div className="hidden md:block text-left leading-tight">
                <div className="text-xs font-semibold text-[#172033]">{currentUser.name}</div>
                <div className="text-[10px] text-[#5A677D]">{roleMeta.shortLabel}</div>
              </div>
            </Link>
          </div>
        </header>

        {/* Page Content with RBAC Route Guard */}
        <main className="flex-1 p-4 lg:p-6">
          {isAuthorized ? (
            children
          ) : (
            <div className="mx-auto max-w-lg rounded-[12px] border border-red-200 bg-white p-8 text-center shadow-xs mt-8">
              <ShieldAlert className="mx-auto h-12 w-12 text-[#DC2626]" />
              <h1 className="mt-4 text-lg font-bold text-[#172033]">Access Restricted</h1>
              <p className="mt-2 text-sm text-[#5A677D]">
                Your current role (<strong>{roleMeta.label}</strong>) does not have permission to view this module.
                Use the role switcher in the top bar or sign in with an authorized account.
              </p>
              <div className="mt-6">
                <Link href="/dashboard">
                  <Button>Return to Dashboard</Button>
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
