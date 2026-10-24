import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createAdminMatch, type CreateMatchPayload } from "@/api/admin.api";

export function useCreateMatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateMatchPayload) => createAdminMatch(payload),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["matches"],
          refetchType: "all",
        }),

        queryClient.invalidateQueries({
          queryKey: ["me", "matches"],
          refetchType: "all",
        }),

        queryClient.invalidateQueries({
          queryKey: ["leaderboard"],
          refetchType: "all",
        }),

        queryClient.invalidateQueries({
          queryKey: ["head-to-head"],
          refetchType: "all",
        }),

        queryClient.invalidateQueries({
          queryKey: ["me", "profile"],
          refetchType: "all",
        }),

        queryClient.invalidateQueries({
          queryKey: ["me", "rating-chart"],
          refetchType: "all",
        }),

        queryClient.invalidateQueries({
          queryKey: ["users", "profile"],
          refetchType: "all",
        }),

        queryClient.invalidateQueries({
          queryKey: ["users", "rating-chart"],
          refetchType: "all",
        }),
      ]);
    },
  });
}
