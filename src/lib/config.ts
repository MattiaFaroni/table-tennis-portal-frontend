const isDev = import.meta.env.DEV;

type RuntimeConfig = {
  API_BASE_URL?: string;
  APP_NAME?: string;
  DEFAULT_PAGE_SIZE?: string;
  ENABLE_DOUBLE_MODE?: string;
};

const runtimeConfig = (window as any).__APP_CONFIG__ as
  RuntimeConfig | undefined;

let apiBaseUrl: string;
let appName: string;
let defaultPageSize: number;
let enableDoubleMode: boolean;

if (isDev) {
  apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

  appName = import.meta.env.VITE_APP_NAME ?? "TT Portal";

  defaultPageSize = Number(import.meta.env.VITE_DEFAULT_PAGE_SIZE ?? "20");

  enableDoubleMode = import.meta.env.VITE_ENABLE_DOUBLE_MODE !== "false";
} else {
  if (!runtimeConfig?.API_BASE_URL) {
    throw new Error(
      "Missing runtime API_BASE_URL (window.__APP_CONFIG__.API_BASE_URL)"
    );
  }

  apiBaseUrl = runtimeConfig.API_BASE_URL;

  appName = runtimeConfig.APP_NAME ?? "TT Portal";

  defaultPageSize = Number(runtimeConfig.DEFAULT_PAGE_SIZE ?? "20");

  enableDoubleMode = runtimeConfig.ENABLE_DOUBLE_MODE !== "false";
}

export const config = {
  apiBaseUrl,
  appName,
  defaultPageSize,
  features: {
    doubleMode: enableDoubleMode,
  },
} as const;
