export {};

declare global {
  interface Window {
    __APP_CONFIG__?: {
      API_BASE_URL?: string;
      APP_NAME?: string;
      DEFAULT_PAGE_SIZE?: string;
      ENABLE_DOUBLE_MODE?: string;
    };
  }
}
