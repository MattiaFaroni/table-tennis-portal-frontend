import { useQuery } from "@tanstack/react-query";
import { getMyMatches, MyMatchesFilter } from "@/api/matches.api";

export function useMyMatches(filter: MyMatchesFilter) {
  return useQuery({
    queryKey: ["me", "matches", filter],
    queryFn: () => getMyMatches(filter),
    staleTime: 30_000,
  });
}
