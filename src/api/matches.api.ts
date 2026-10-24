import { apiClient } from "./client";

export type MatchType = "SINGLE" | "DOUBLE";

export type MyMatchesFilter = {
  type?: MatchType | "ALL";
  result?: "ALL" | "WON" | "LOST";
  page?: number;
  size?: number;
};

export const getMyMatches = ({
  type,
  result,
  page = 0,
  size = 20,
}: MyMatchesFilter) => {
  const query: {
    page: number;
    size: number;
    type?: MatchType;
    winner?: boolean;
  } = {
    page,
    size,
  };

  if (type && type !== "ALL") {
    query.type = type;
  }

  if (result && result !== "ALL") {
    query.winner = result === "WON";
  }

  return apiClient.GET("/api/matches/me", {
    params: { query },
  });
};

export type AllMatchesFilter = {
  userId?: number;
  opponentId?: number;
  type?: MatchType | "ALL";
  winner?: boolean;
  page?: number;
  size?: number;
};

export const getAllMatches = ({
  userId,
  opponentId,
  type,
  winner,
  page = 0,
  size = 20,
}: AllMatchesFilter) => {
  const query: {
    userId?: number;
    opponentId?: number;
    type?: MatchType;
    winner?: boolean;
    page: number;
    size: number;
  } = {
    page,
    size,
  };

  if (userId != null) {
    query.userId = userId;
  }

  if (opponentId != null) {
    query.opponentId = opponentId;
  }

  if (type && type !== "ALL") {
    query.type = type;
  }

  if (winner != null) {
    query.winner = winner;
  }

  return apiClient.GET("/api/matches", {
    params: {
      query,
    },
  });
};

export const cancelMatch = (matchId: number) => {
  return apiClient.POST("/api/admin/matches/{matchId}/cancel", {
    params: {
      path: {
        matchId,
      },
    },
  });
};
