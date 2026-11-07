import { useLayoutEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { DashboardShell } from "./DashboardShell";
import { TopNav } from "./TopNav";

export function AppLayout() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <DashboardShell>
      <TopNav />
      <main key={pathname} className="route-transition">
        <Outlet />
      </main>
    </DashboardShell>
  );
}
