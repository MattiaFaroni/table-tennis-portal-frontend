import { apiClient } from "./client";
import type { components } from "./schema";

export type LoginRequest = components["schemas"]["LoginRequest"];
export type AuthResponse = components["schemas"]["AuthResponse"];
export type ChangePasswordRequest =
  components["schemas"]["ChangePasswordRequest"];

export const login = async (username: string, password: string) => {
  const { data, error } = await apiClient.POST("/api/auth/login", {
    body: { username, password },
  });

  if (error || !data) {
    const errorObj = error as unknown as { message?: string } | undefined;
    throw new Error(errorObj?.message ?? "Invalid username or password");
  }

  return { data };
};

export const logout = () =>
  apiClient.POST("/api/auth/logout", {
    params: {
      cookie: { refreshToken: null as unknown as string },
    },
  });

export const refreshToken = () =>
  apiClient.POST("/api/auth/refresh", {
    params: {
      cookie: { refreshToken: null as unknown as string },
    },
  });

export const changePassword = async (
  currentPassword: string,
  newPassword: string
) => {
  const { data, error } = await apiClient.POST("/api/auth/change-password", {
    body: { currentPassword, newPassword },
  });

  if (error) {
    const errorObj = error as unknown as { message?: string } | undefined;
    throw new Error(errorObj?.message ?? "Current password is incorrect");
  }

  return data;
};
