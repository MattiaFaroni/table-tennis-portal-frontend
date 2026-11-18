import { lazy, Suspense, type ReactNode } from "react";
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

function withPageSuspense(page: ReactNode) {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-[60vh]"
          role="status"
          aria-label="Caricamento sezione"
        />
      }
    >
      {page}
    </Suspense>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={withPageSuspense(<SignInPage />)} />
      <Route
        path="/auth/change-password"
        element={withPageSuspense(<ChangePasswordPage />)}
      />

      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route
          path="/dashboard"
          element={withPageSuspense(<DashboardPage />)}
        />
        <Route path="/matches" element={withPageSuspense(<MatchesPage />)} />
        <Route path="/rankings" element={withPageSuspense(<RankingsPage />)} />
        <Route path="/users" element={withPageSuspense(<UsersPage />)} />
        <Route
          path="/manage"
          element={withPageSuspense(
            <RequireAdmin>
              <ManagePage />
            </RequireAdmin>
          )}
        />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
