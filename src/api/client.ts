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
let refreshPromise: Promise<string | null> | null = null;
const retryRequests = new WeakMap<Request, Request>();

function isAuthEndpoint(url: string) {
  const requestUrl = new URL(url, window.location.origin);

  return (
    requestUrl.pathname.endsWith("/api/auth/login") ||
    requestUrl.pathname.endsWith("/api/auth/refresh") ||
    requestUrl.pathname.endsWith("/api/auth/logout")
  );
}

function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const { data, error } = await apiClient.POST("/api/auth/refresh", {
        params: {
          cookie: { refreshToken: "" },
        },
      });

      if (error || !data?.accessToken) {
        return null;
      }

      useAuthStore.getState().setToken(data.accessToken);
      return data.accessToken;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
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

    retryRequests.set(request, request.clone());

    return request;
  },

  async onResponse({ request, response }) {
    if (response.status !== 401 || isAuthEndpoint(request.url)) {
      return response;
    }

    const currentToken = useAuthStore.getState().accessToken;
    const requestToken = request.headers.get("Authorization");
    const accessToken =
      currentToken && requestToken !== `Bearer ${currentToken}`
        ? currentToken
        : await refreshAccessToken();

    if (!accessToken) {
      handleExpiredSession();
      return response;
    }

    const retryRequest = retryRequests.get(request);
    if (!retryRequest) {
      handleExpiredSession();
      return response;
    }

    retryRequest.headers.set("Authorization", `Bearer ${accessToken}`);
    const retryResponse = await fetch(retryRequest);

    if (retryResponse.status === 401) {
      handleExpiredSession();
    }

    return retryResponse;
  },
});
