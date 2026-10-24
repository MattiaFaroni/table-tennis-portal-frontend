import { apiClient } from "./client";

export const getMyProfile = () => apiClient.GET("/api/users/me/profile");

export const getMyRatingChart = (type: "SINGLE" | "DOUBLE") =>
  apiClient.GET("/api/users/me/rating-chart", {
    params: { query: { type } },
  });
