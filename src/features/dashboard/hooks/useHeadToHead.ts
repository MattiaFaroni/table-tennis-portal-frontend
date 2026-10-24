import { useQuery } from "@tanstack/react-query";
import { getHeadToHead } from "@/api/users.api";

export function useHeadToHead(
  userId: number | null,
  opponentId: number | undefined
) {
  const enabled = userId != null && opponentId != null;

  return useQuery({
    queryKey: ["head-to-head", userId ?? null, opponentId ?? null],

    queryFn: async () => {
      if (userId == null || opponentId == null) {
        throw new Error("Player and opponent are required");
      }

      const response = await getHeadToHead(userId, opponentId);

      if (!response) {
        throw new Error("Head-to-head response is empty");
      }

      return response;
    },

    enabled,
  });
}
