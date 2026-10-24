import { useQuery } from "@tanstack/react-query";
import { getLeaderboard, type RankingType } from "@/api/rankings.api";

export function useLeaderboard(type: RankingType, page: number, size = 20) {
  return useQuery({
    queryKey: ["leaderboard", type, page, size],
    queryFn: () => getLeaderboard(type, page, size),
    staleTime: 30_000,
  });
}
