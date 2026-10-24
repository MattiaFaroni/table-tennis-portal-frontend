import { useQuery } from "@tanstack/react-query";
import { searchUsers } from "@/api/users.api";
import { useDebounce } from "@/hooks/useDebounce";

export function useUsers(q: string) {
  const trimmedQ = q.trim();
  const debouncedQ = useDebounce(trimmedQ, 400);

  return useQuery({
    queryKey: ["users", debouncedQ],
    queryFn: () => searchUsers({ q: debouncedQ, page: 0, size: 10 }),
    enabled: debouncedQ.length > 1,
  });
}
