import { ReactNode } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useMyProfile } from "@/features/dashboard/hooks/useMyProfile";

interface RequireAdminProps {
  children?: ReactNode;
}

export function RequireAdmin({ children }: RequireAdminProps) {
  const { user } = useAuth();
  const profileQuery = useMyProfile();

  if (profileQuery.isLoading) {
    return <p className="text-xs text-white/60">Loading…</p>;
  }

  const isAdmin =
    user?.role === "ADMIN" || profileQuery.data?.data?.role === "ADMIN";

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children ?? <Outlet />}</>;
}
