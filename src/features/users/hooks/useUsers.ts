import { useQuery } from "@tanstack/react-query";
import { searchUsers } from "@/api/users.api";

export function useUsers(
  filter: { q?: string; page?: number; size?: number },
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: ["users", filter],
    queryFn: () => searchUsers(filter),
    enabled: options?.enabled ?? true,
  });
}
