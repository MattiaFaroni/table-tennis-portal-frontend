import { useQuery } from "@tanstack/react-query";
import { getAdminEloConfig } from "@/api/admin.api";

export function useEloConfig() {
  return useQuery({
    queryKey: ["admin", "elo-config"],
    queryFn: getAdminEloConfig,
  });
}
