import { useMutation } from "@tanstack/react-query";
import { logout } from "@/api/auth.api";
import { useAuthStore } from "@/store/authStore";
import { useNavigate } from "react-router-dom";
import { queryClient } from "@/lib/queryClient";

export function useLogout() {
  const navigate = useNavigate();

  return useMutation({
    onMutate: () => {
      useAuthStore.getState().clearSession();
      queryClient.clear();
      navigate("/login", { replace: true });
    },
    mutationFn: () => logout(),
    onSuccess: () => {
      useAuthStore.getState().clearSession();
      queryClient.clear();
      navigate("/login", { replace: true });
    },
  });
}
