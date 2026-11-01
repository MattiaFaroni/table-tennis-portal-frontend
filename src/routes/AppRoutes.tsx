import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { RequireAuth } from "@/routes/guards/RequireAuth";
import { RequireAdmin } from "@/routes/guards/RequireAdmin";
import { AppLayout } from "@/components/layout/AppLayout";

const SignInPage = lazy(() =>
  import("@/features/auth/pages/SignInPage").then((module) => ({
    default: module.SignInPage,
  }))
);
const ChangePasswordPage = lazy(() =>
  import("@/features/auth/pages/ChangePasswordPage").then((module) => ({
    default: module.ChangePasswordPage,
  }))
);
const DashboardPage = lazy(() =>
  import("@/features/dashboard/pages/DashboardPage").then((module) => ({
    default: module.DashboardPage,
  }))
);
const MatchesPage = lazy(() =>
  import("@/features/matches/pages/MatchesPage").then((module) => ({
    default: module.MatchesPage,
  }))
);
const RankingsPage = lazy(() =>
  import("@/features/rankings/pages/RankingsPage").then((module) => ({
    default: module.RankingsPage,
  }))
);
const ManagePage = lazy(() =>
  import("@/features/admin/pages/ManagePage").then((module) => ({
    default: module.ManagePage,
  }))
);
const UsersPage = lazy(() =>
  import("@/features/users/pages/UsersPage").then((module) => ({
    default: module.UsersPage,
  }))
);

export function AppRoutes() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0b0b0b]" />}>
      <Routes>
        <Route path="/login" element={<SignInPage />} />
        <Route path="/auth/change-password" element={<ChangePasswordPage />} />

        <Route
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/matches" element={<MatchesPage />} />
          <Route path="/rankings" element={<RankingsPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route
            path="/manage"
            element={
              <RequireAdmin>
                <ManagePage />
              </RequireAdmin>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}
