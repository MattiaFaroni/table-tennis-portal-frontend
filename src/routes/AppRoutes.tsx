import { Navigate, Route, Routes } from "react-router-dom";

import { SignInPage } from "@/features/auth/pages/SignInPage";
import { ChangePasswordPage } from "@/features/auth/pages/ChangePasswordPage";

import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import { RequireAuth } from "@/routes/guards/RequireAuth";
import { RequireAdmin } from "@/routes/guards/RequireAdmin";
import { AppLayout } from "@/components/layout/AppLayout";

import { MatchesPage } from "@/features/matches/pages/MatchesPage";
import { RankingsPage } from "@/features/rankings/pages/RankingsPage";
import { ManagePage } from "@/features/admin/pages/ManagePage";
import { UsersPage } from "@/features/users/pages/UsersPage";

export function AppRoutes() {
  return (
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
  );
}
