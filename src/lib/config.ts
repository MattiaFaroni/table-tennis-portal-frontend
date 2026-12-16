const isDev = import.meta.env.DEV;

type RuntimeConfig = {
  API_BASE_URL?: string;
};

const runtimeConfig = (window as any).__APP_CONFIG__ as
  RuntimeConfig | undefined;

let apiBaseUrl: string;

if (isDev) {
  apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";
} else {
  if (!runtimeConfig?.API_BASE_URL) {
    throw new Error(
      "Missing runtime API_BASE_URL (window.__APP_CONFIG__.API_BASE_URL)"
    );
  }

  apiBaseUrl = runtimeConfig.API_BASE_URL;
}

export const config = {
  apiBaseUrl,
} as const;
