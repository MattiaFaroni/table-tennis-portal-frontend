import { create } from "zustand";

export interface AuthUser {
  id: number;
  username: string;
  avatar?: string;
  role: "ADMIN" | "GUEST";
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  setToken: (token: string) => void;
  setSession: (payload: { user: AuthUser; accessToken: string }) => void;
  clearSession: () => void;
  finishHydration: () => void;
  hydrate: () => void;
}

const LEGACY_STORAGE_KEY = "auth_state";

function removeLegacyAuthState() {
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch (error) {
    console.warn("Unable to remove legacy authentication state.", error);
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isHydrated: false,

  setToken: (token) => {
    set({ accessToken: token });
  },

  setSession: ({ user, accessToken }) => {
    set({
      user,
      accessToken,
      isAuthenticated: true,
      isHydrated: true,
    });
  },

  clearSession: () => {
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isHydrated: true,
    });

    removeLegacyAuthState();
  },

  finishHydration: () => {
    set({ isHydrated: true });
  },

  hydrate: () => {
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isHydrated: false,
    });
    removeLegacyAuthState();
  },
}));
