import { apiClient } from "./client";
import type { components } from "./schema";

export type SearchUsersParams = {
  q?: string;
  page?: number;
  size?: number;
};

export type UserStatusResponse = components["schemas"]["UserStatusResponse"];
export type UserProfileResponse = components["schemas"]["UserProfileResponse"];
export type RatingChartResponse = components["schemas"]["RatingChartResponse"];
export type HeadToHeadResponse = components["schemas"]["HeadToHeadResponse"];

export const searchUsers = ({
  q,
  page = 0,
  size = 20,
}: SearchUsersParams = {}) => {
  return apiClient.GET("/api/users", {
    params: {
      query: {
        q: q || undefined,
        page,
        size,
      },
    },
  });
};

export const disableUser = async (userId: number) => {
  const { data, error } = await apiClient.PATCH(
    "/api/admin/users/{id}/disable",
    {
      params: {
        path: {
          id: userId,
        },
      },
    }
  );

  if (error) {
    throw new Error(
      (error as { message?: string })?.message ?? "Unable to disable user"
    );
  }

  return data;
};

export const enableUser = async (userId: number) => {
  const { data, error } = await apiClient.PATCH(
    "/api/admin/users/{id}/enable",
    {
      params: {
        path: {
          id: userId,
        },
      },
    }
  );

  if (error) {
    throw new Error(
      (error as { message?: string })?.message ?? "Unable to enable user"
    );
  }

  return data;
};

export const resetUserPassword = async (
  userId: number,
  newPassword: string
) => {
  const { data, error } = await apiClient.POST(
    "/api/admin/users/{userId}/password",
    {
      params: {
        path: {
          userId,
        },
      },
      body: {
        newPassword,
      },
    }
  );

  if (error) {
    throw new Error(
      (error as { message?: string })?.message ?? "Unable to reset password"
    );
  }

  return data;
};

export const uploadAvatar = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  const { data, error } = await apiClient.POST("/api/users/me/avatar-file", {
    body: formData as unknown as {
      file: string;
    },
  });

  if (error) {
    throw new Error(
      (error as { message?: string })?.message ?? "Unable to upload avatar"
    );
  }

  return data;
};

export const getUserProfile = async (userId: number) => {
  const { data, error } = await apiClient.GET("/api/users/{userId}/profile", {
    params: {
      path: {
        userId,
      },
    },
  });

  if (error) {
    throw new Error(
      (error as { message?: string })?.message ?? "Unable to load user profile"
    );
  }

  return data;
};

export const getUserRatingChart = async (
  userId: number,
  type: "SINGLE" | "DOUBLE"
) => {
  const { data, error } = await apiClient.GET(
    "/api/users/{userId}/rating-chart",
    {
      params: {
        path: {
          userId,
        },
        query: {
          type,
        },
      },
    }
  );

  if (error) {
    throw new Error(
      (error as { message?: string })?.message ??
        "Unable to load user rating chart"
    );
  }

  return data;
};

export const getHeadToHead = async (userId: number, opponentId: number) => {
  const { data, error } = await apiClient.GET(
    "/api/users/{userId}/head-to-head/{opponentId}",
    {
      params: {
        path: {
          userId,
          opponentId,
        },
      },
    }
  );

  if (error) {
    throw new Error(
      (error as { message?: string })?.message ??
        "Unable to load head-to-head statistics"
    );
  }

  return data;
};
