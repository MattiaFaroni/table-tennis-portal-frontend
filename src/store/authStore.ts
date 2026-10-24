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
  hydrate: () => void;
}

const STORAGE_KEY = "auth_state";

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isHydrated: false,

  setToken: (token) => {
    set({ accessToken: token });

    const current = get();
    const toSave = {
      accessToken: token,
      user: current.user,
      isAuthenticated: current.isAuthenticated,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  },

  setSession: ({ user, accessToken }) => {
    set({
      user,
      accessToken,
      isAuthenticated: true,
      isHydrated: true,
    });

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ user, accessToken, isAuthenticated: true })
    );
  },

  clearSession: () => {
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isHydrated: true,
    });

    localStorage.removeItem(STORAGE_KEY);
  },

  hydrate: () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      set({ isHydrated: true });
      return;
    }

    try {
      const parsed = JSON.parse(raw) as {
        user?: AuthUser;
        accessToken?: string;
        isAuthenticated?: boolean;
      };

      set({
        user: parsed.user ?? null,
        accessToken: parsed.accessToken ?? null,
        isAuthenticated: parsed.isAuthenticated ?? false,
        isHydrated: true,
      });
    } catch {
      set({ isHydrated: true });
    }
  },
}));
