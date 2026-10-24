import { useQuery } from "@tanstack/react-query";
import { getMyRatingChart } from "@/api/profile.api";

export function useMyRatingChart(type: "SINGLE" | "DOUBLE") {
  return useQuery({
    queryKey: ["me", "rating-chart", type],
    queryFn: () => getMyRatingChart(type),
  });
}
