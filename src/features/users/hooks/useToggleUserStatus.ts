import { useMutation, useQueryClient } from "@tanstack/react-query";

import { disableUser, enableUser } from "@/api/users.api";

interface ToggleUserStatusPayload {
  userId: number;
  enabled: boolean;
}

export function useToggleUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, enabled }: ToggleUserStatusPayload) =>
      enabled ? enableUser(userId) : disableUser(userId),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["leaderboard"],
          refetchType: "all",
        }),

        queryClient.invalidateQueries({
          queryKey: ["users"],
          refetchType: "all",
        }),

        queryClient.invalidateQueries({
          queryKey: ["me"],
          refetchType: "all",
        }),
      ]);
    },
  });
}
