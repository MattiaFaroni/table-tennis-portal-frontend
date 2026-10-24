import { useMutation } from "@tanstack/react-query";
import { logout } from "@/api/auth.api";
import { useAuthStore } from "@/store/authStore";
import { useNavigate } from "react-router-dom";

export function useLogout() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: () => logout(),
    onSuccess: () => {
      useAuthStore.getState().clearSession();
      navigate("/login", { replace: true });
    },
  });
}
