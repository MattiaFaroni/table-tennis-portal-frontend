import { useMutation, useQueryClient } from "@tanstack/react-query";

import { cancelMatch } from "@/api/matches.api";

export function useCancelMatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (matchId: number) => cancelMatch(matchId),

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
