import { useQuery } from "@tanstack/react-query";
import { getUserRatingChart } from "@/api/users.api";

export function useUserRatingChart(
  userId: number | null,
  type: "SINGLE" | "DOUBLE"
) {
  return useQuery({
    queryKey: ["users", "rating-chart", userId, type],
    queryFn: () => {
      if (userId == null) {
        throw new Error("User ID is required");
      }

      return getUserRatingChart(userId, type);
    },
    enabled: userId != null,
  });
}
