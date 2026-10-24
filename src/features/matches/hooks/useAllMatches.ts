import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getAllMatches, type AllMatchesFilter } from "@/api/matches.api";

export function useAllMatches(filter: AllMatchesFilter) {
  const {
    userId,
    opponentId,
    type = "ALL",
    winner,
    page = 0,
    size = 20,
  } = filter;

  return useQuery({
    queryKey: [
      "matches",
      userId ?? null,
      opponentId ?? null,
      type,
      winner ?? null,
      page,
      size,
    ],

    queryFn: async () => {
      const response = await getAllMatches({
        userId,
        opponentId,
        type: type !== "ALL" ? type : undefined,
        winner,
        page,
        size,
      });

      if (!response.data) {
        throw new Error("The API response contains no data");
      }

      return response.data;
    },

    placeholderData: keepPreviousData,
  });
}
