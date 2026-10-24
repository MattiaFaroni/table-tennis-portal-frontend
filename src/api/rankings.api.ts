import { apiClient } from "./client";
import type { components } from "./schema";

export type RankingType = "SINGLE" | "DOUBLE";

export type LeaderboardEntry =
  components["schemas"]["LeaderboardEntryResponse"];
export type LeaderboardResponse = components["schemas"]["LeaderboardResponse"];
export type MyLeaderboardPositionResponse =
  components["schemas"]["MyLeaderboardPositionResponse"];

export const getLeaderboard = async (
  type: RankingType,
  page = 0,
  size = 20
) => {
  const { data, error } = await apiClient.GET("/api/leaderboard", {
    params: {
      query: {
        type,
        page,
        size,
      },
    },
  });

  if (error) {
    throw new Error(
      (error as { message?: string })?.message ?? "Unable to load leaderboard"
    );
  }

  return data;
};

export const getMyLeaderboardPosition = async (type: RankingType) => {
  const { data, error } = await apiClient.GET("/api/leaderboard/me", {
    params: {
      query: {
        type,
      },
    },
  });

  if (error) {
    throw new Error(
      (error as { message?: string })?.message ??
        "Unable to load your leaderboard position"
    );
  }

  return data;
};
