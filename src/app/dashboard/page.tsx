import { AppShell } from "@/components/layout/AppShell";
import { RoleDashboardView } from "@/components/dashboards/RoleDashboards";

export default function DashboardPage() {
  return (
    <AppShell>
      <RoleDashboardView />
    </AppShell>
  );
}
