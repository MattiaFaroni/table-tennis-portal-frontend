import { apiClient } from "./client";
import type { components } from "./schema";

export type MatchType = "SINGLE" | "DOUBLE";
export type MatchWinner = "TEAM_A" | "TEAM_B";
export type MatchStatus = "COMPLETED" | "CANCELLED";
export type UserRole = "ADMIN" | "GUEST";

export type CreateUserPayload = components["schemas"]["CreateUserRequest"];
export type CreateMatchParticipantPayload =
  components["schemas"]["MatchParticipantRequest"];
export type CreateMatchPayload = components["schemas"]["CreateMatchRequest"];
export type EloConfig = components["schemas"]["EloConfigResponse"];
export type UpdateEloConfigPayload =
  components["schemas"]["UpdateEloConfigRequest"];
export type DisabledUser = components["schemas"]["UserListItemResponse"];

export const createAdminUser = async (payload: CreateUserPayload) => {
  const { data, error } = await apiClient.POST("/api/admin/users", {
    body: payload,
  });

  if (error) {
    const errorObj = error as unknown as { message?: string } | undefined;
    throw new Error(errorObj?.message ?? "Unable to create user");
  }

  return data;
};

export const createAdminMatch = async (payload: CreateMatchPayload) => {
  const { data, error } = await apiClient.POST("/api/admin/matches", {
    body: payload,
  });

  if (error) {
    const errorObj = error as unknown as { message?: string } | undefined;
    throw new Error(errorObj?.message ?? "Unable to create match");
  }

  return data;
};

export const getAdminEloConfig = async () => {
  const { data, error } = await apiClient.GET("/api/admin/elo-config");

  if (error) {
    const errorObj = error as unknown as { message?: string } | undefined;
    throw new Error(errorObj?.message ?? "Unable to load ELO configuration");
  }

  return data;
};

export const updateAdminEloConfig = async (payload: UpdateEloConfigPayload) => {
  const { data, error } = await apiClient.PUT("/api/admin/elo-config", {
    body: payload,
  });

  if (error) {
    const errorObj = error as unknown as { message?: string } | undefined;
    throw new Error(errorObj?.message ?? "Unable to update ELO configuration");
  }

  return data;
};

export const getDisabledUsers = async () => {
  const { data, error } = await apiClient.GET("/api/users/disabled");

  if (error) {
    const errorObj = error as unknown as { message?: string } | undefined;
    throw new Error(errorObj?.message ?? "Unable to load disabled users");
  }

  return data ?? [];
};
