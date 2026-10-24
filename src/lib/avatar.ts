import { config } from "./config";

export function getAvatar(avatar?: string | null) {
  if (!avatar) {
    return undefined;
  }

  const baseNormalized = config.apiBaseUrl.endsWith("/")
    ? config.apiBaseUrl.slice(0, -1)
    : config.apiBaseUrl;

  return `${baseNormalized}/api/avatars/${encodeURIComponent(avatar)}`;
}
