import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import { getMyProfile } from "./api/profile.api";
import { refreshToken } from "./api/auth.api";
import { queryClient } from "./lib/queryClient";
import { useAuthStore } from "./store/authStore";
import "./index.css";

async function restoreSession() {
  const authStore = useAuthStore.getState();
  authStore.hydrate();

  try {
    const { data: auth, error, response } = await refreshToken();
    if (error || !auth?.accessToken) {
      if (response.status !== 401) {
        console.error("Unable to refresh the session.", error);
      }
      useAuthStore.getState().clearSession();
      return;
    }

    useAuthStore.getState().setToken(auth.accessToken);

    if (auth.firstLogin) {
      useAuthStore.getState().finishHydration();
      return;
    }

    const { data: profile, error: profileError } = await getMyProfile();
    if (
      profileError ||
      profile?.id == null ||
      !profile.username ||
      !profile.role
    ) {
      console.error(
        "Unable to restore the authenticated user profile.",
        profileError
      );
      useAuthStore.getState().clearSession();
      return;
    }

    useAuthStore.getState().setSession({
      user: {
        id: profile.id,
        username: profile.username,
        avatar: profile.avatar,
        role: profile.role,
      },
      accessToken: auth.accessToken,
    });
  } catch (error) {
    console.error("Unable to restore the user session.", error);
    useAuthStore.getState().clearSession();
  }
}

void restoreSession();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
