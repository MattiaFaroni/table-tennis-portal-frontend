import { useQuery } from "@tanstack/react-query";
import { getUserProfile } from "@/api/users.api";

export function useUserProfile(
  userId: number | null,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: ["users", "profile", userId],
    queryFn: () => {
      if (userId == null) {
        throw new Error("User ID is required");
      }

      return getUserProfile(userId);
    },
    enabled: (options?.enabled ?? true) && userId != null,
  });
}
