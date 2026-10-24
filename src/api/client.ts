import createClient from "openapi-fetch";
import type { paths } from "./schema.d.ts";

import { config } from "@/lib/config";
import { queryClient } from "@/lib/queryClient";
import { useAuthStore } from "@/store/authStore";

export const apiClient = createClient<paths>({
  baseUrl: config.apiBaseUrl,
  credentials: "include",
});

let isRedirectingToLogin = false;

function isAuthEndpoint(url: string) {
  const requestUrl = new URL(url, window.location.origin);

  return (
    requestUrl.pathname.includes("/api/auth/login") ||
    requestUrl.pathname.includes("/api/auth/refresh")
  );
}

function handleExpiredSession() {
  if (isRedirectingToLogin) {
    return;
  }

  isRedirectingToLogin = true;

  useAuthStore.getState().clearSession();

  queryClient.clear();

  window.location.replace("/login");
}

apiClient.use({
  async onRequest({ request }) {
    if (isAuthEndpoint(request.url)) {
      return request;
    }

    const token = useAuthStore.getState().accessToken;
    if (token) {
      request.headers.set("Authorization", `Bearer ${token}`);
    }

    return request;
  },

  async onResponse({ request, response }) {
    if (response.status !== 401 && response.status !== 403) {
      return response;
    }

    if (isAuthEndpoint(request.url)) {
      return response;
    }

    handleExpiredSession();

    return response;
  },

  async onError({ request, error }) {
    const status = error instanceof Response ? error.status : undefined;

    if (status !== 401 && status !== 403) {
      return;
    }

    if (isAuthEndpoint(request.url)) {
      return;
    }

    handleExpiredSession();
  },
});
