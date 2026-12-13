import { useMutation } from "@tanstack/react-query";
import { login } from "@/api/auth.api";
import { getMyProfile } from "@/api/profile.api";
import { useAuthStore } from "@/store/authStore";
import { useNavigate } from "react-router-dom";

interface LoginVariables {
  username: string;
  password: string;
}

interface AuthResponse {
  accessToken: string;
  firstLogin: boolean;
}

export function useLogin() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async ({ username, password }: LoginVariables) => {
      const result = (await login(username, password)) as {
        data: AuthResponse;
      };
      const auth = result.data;

      if (!auth.accessToken) {
        throw new Error("Login did not return an access token");
      }

      useAuthStore.getState().setToken(auth.accessToken);

      if (auth.firstLogin) {
        return { auth, profile: null };
      }

      const { data: profile, error } = await getMyProfile();
      if (error || profile?.id == null || !profile.username || !profile.role) {
        throw new Error("Unable to load the authenticated user profile");
      }

      return {
        auth,
        profile: {
          id: profile.id,
          username: profile.username,
          avatar: profile.avatar,
          role: profile.role,
        },
      };
    },

    onSuccess: ({ auth, profile }) => {
      if (auth.firstLogin) {
        navigate("/auth/change-password", {
          replace: true,
        });
        return;
      }

      if (!profile) {
        useAuthStore.getState().clearSession();
        return;
      }

      useAuthStore.getState().setSession({
        user: {
          id: profile.id,
          username: profile.username,
          avatar: profile.avatar,
          role: profile.role,
        },
        accessToken: auth.accessToken,
      });

      navigate("/dashboard", { replace: true });
    },
    onError: () => {
      useAuthStore.getState().clearSession();
    },
  });
}
