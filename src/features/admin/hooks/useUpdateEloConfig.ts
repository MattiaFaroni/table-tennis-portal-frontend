import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  updateAdminEloConfig,
  type UpdateEloConfigPayload,
} from "@/api/admin.api";

export function useUpdateEloConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateEloConfigPayload) =>
      updateAdminEloConfig(payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin", "elo-config"],
        refetchType: "all",
      });
    },
  });
}
