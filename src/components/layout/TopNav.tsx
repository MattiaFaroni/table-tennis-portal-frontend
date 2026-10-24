import {
  BarChart3,
  Crown,
  LogOut,
  Menu,
  Settings2,
  Swords,
  Trophy,
  Users,
} from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";

import { useLogout } from "@/features/auth/hooks/useLogout";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useMyProfile } from "@/features/dashboard/hooks/useMyProfile";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type NavItem = {
  label: string;
  path: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
};

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    label: "Matches",
    path: "/matches",
    icon: <Swords className="h-4 w-4" />,
  },
  {
    label: "Rankings",
    path: "/rankings",
    icon: <Crown className="h-4 w-4" />,
  },
  {
    label: "Users",
    path: "/users",
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: "Manage",
    path: "/manage",
    icon: <Settings2 className="h-4 w-4" />,
    adminOnly: true,
  },
];

export function TopNav() {
  const { user } = useAuth();
  const profileQuery = useMyProfile();

  const logoutMutation = useLogout();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin =
    user?.role === "ADMIN" || profileQuery.data?.data?.role === "ADMIN";

  const visibleNavItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <header className="mb-4 rounded-[1.5rem] border border-white/10 bg-[#0f0f0f] px-4 py-3 shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white shadow-[0_10px_24px_rgba(0,0,0,0.22)]">
            <div className="absolute inset-[3px] rounded-[0.9rem] bg-gradient-to-br from-black/5 via-transparent to-black/10" />

            <Trophy className="relative z-10 h-5 w-5 text-black" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-xs font-semibold tracking-[0.06em] text-white">
              Table Tennis Portal
            </p>

            <p className="text-xs text-white/45">
              Track matches, ratings and performance
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              className="flex items-center gap-2 rounded-full px-3 py-2 text-xs text-white/70 transition hover:bg-white/5 hover:text-white lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
              Menu
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="border border-white/10 bg-[#0f0f0f] text-white"
            >
              {visibleNavItems.map((item) => {
                const isActive = location.pathname.startsWith(item.path);

                return (
                  <DropdownMenuItem
                    key={`${item.label}-${item.path}`}
                    onSelect={() => navigate(item.path)}
                    className={cn(
                      "cursor-pointer text-white/70 focus:bg-white/10 focus:text-white",
                      isActive && "bg-white/10 text-white"
                    )}
                  >
                    {item.icon}
                    {item.label}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          {visibleNavItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);

            return (
              <button
                key={`${item.label}-${item.path}`}
                type="button"
                onClick={() => navigate(item.path)}
                className={cn(
                  "hidden items-center gap-2 rounded-full px-4 py-2 text-xs transition lg:flex",
                  isActive
                    ? "bg-white text-black"
                    : "bg-transparent text-white/70 hover:bg-white/5 hover:text-white"
                )}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
            className="rounded-full p-2 text-white/70 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
            aria-label="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </nav>
      </div>
    </header>
  );
}
