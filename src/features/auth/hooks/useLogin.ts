import { useMutation } from "@tanstack/react-query";
import { login } from "@/api/auth.api";
import { useAuthStore } from "@/store/authStore";
import { useNavigate } from "react-router-dom";

interface LoginVariables {
  username: string;
  password: string;
}

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  firstLogin: boolean;
}

export function useLogin() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ username, password }: LoginVariables) =>
      login(username, password) as Promise<{ data: AuthResponse }>,

    onSuccess: (result, variables) => {
      const auth = result.data;
      const { username } = variables;

      if (auth.firstLogin) {
        useAuthStore.getState().setToken(auth.accessToken);

        navigate("/auth/change-password", {
          replace: true,
          state: { username },
        });
        return;
      }

      useAuthStore.getState().setSession({
        user: {
          id: 0,
          username,
          role: "GUEST",
        },
        accessToken: auth.accessToken,
      });

      navigate("/dashboard", { replace: true });
    },
  });
}
