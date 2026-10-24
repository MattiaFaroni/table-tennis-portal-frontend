import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createAdminUser, type CreateUserPayload } from "@/api/admin.api";

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateUserPayload) => createAdminUser(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["leaderboard"] }),
        queryClient.invalidateQueries({
          queryKey: ["my-leaderboard-position"],
        }),
        queryClient.invalidateQueries({ queryKey: ["users"] }),
      ]);
    },
  });
}
