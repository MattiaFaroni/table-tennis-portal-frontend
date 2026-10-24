import { Outlet } from "react-router-dom";
import { DashboardShell } from "./DashboardShell";
import { TopNav } from "./TopNav";

export function AppLayout() {
  return (
    <DashboardShell>
      <TopNav />
      <Outlet />
    </DashboardShell>
  );
}
