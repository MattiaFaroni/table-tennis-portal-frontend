import { useQuery } from "@tanstack/react-query";
import { getMyLeaderboardPosition, type RankingType } from "@/api/rankings.api";

export function useMyLeaderboardPosition(type: RankingType) {
  return useQuery({
    queryKey: ["leaderboard", "me", type],
    queryFn: () => getMyLeaderboardPosition(type),
    staleTime: 30_000,
  });
}
