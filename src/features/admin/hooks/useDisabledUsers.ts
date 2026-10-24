import { useQuery } from "@tanstack/react-query";

import { getDisabledUsers } from "@/api/admin.api";

export function useDisabledUsers() {
  return useQuery({
    queryKey: ["users", "disabled"],
    queryFn: getDisabledUsers,
  });
}
