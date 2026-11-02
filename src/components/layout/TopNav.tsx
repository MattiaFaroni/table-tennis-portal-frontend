import {
  Crown,
  LayoutDashboard,
  LogOut,
  Menu,
  SlidersVertical,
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
    icon: <LayoutDashboard className="h-4 w-4" />,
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
    icon: <SlidersVertical className="h-4 w-4" />,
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
    <header className="mb-4 rounded-[1.5rem] border border-white/[0.09] bg-[#111311]/90 px-4 py-3 shadow-[0_24px_80px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur-xl">
      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="group relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#202020] shadow-[0_8px_20px_rgba(0,0,0,0.25)]">
            <Trophy className="h-5 w-5 text-violet-400 transition-[filter] duration-300 group-hover:drop-shadow-[0_0_8px_rgba(167,139,250,0.9)]" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-xs font-semibold tracking-[0.06em] text-white">
              Table Tennis Portal
            </p>

            <p className="hidden text-xs text-white/45 sm:block">
              Track matches, ratings and performance
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              className="group flex items-center gap-2 rounded-full px-3 py-2 text-xs text-white/70 transition hover:bg-white/5 hover:text-white lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4 text-white/65" />
              Menu
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="border border-white/10 bg-[#141414] text-white"
            >
              {visibleNavItems.map((item) => {
                const isActive = location.pathname.startsWith(item.path);

                return (
                  <DropdownMenuItem
                    key={`${item.label}-${item.path}`}
                    onSelect={() => navigate(item.path)}
                    className={cn(
                      "group cursor-pointer text-white/65 focus:bg-white/[0.035] focus:text-white",
                      isActive && "bg-white/[0.06] text-white"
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
                  "group hidden items-center gap-2 rounded-full px-4 py-2 text-xs transition-[background-color,border-color,color] duration-300 ease-in-out lg:flex",
                  isActive
                    ? "border border-white/[0.04] bg-white/[0.06] text-white"
                    : "border border-transparent bg-transparent text-white/65 hover:bg-white/[0.025] hover:text-white"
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
            className="group rounded-full p-2 text-white/70 transition hover:bg-white/[0.025] hover:text-white disabled:opacity-50"
            aria-label="Logout"
          >
            <LogOut className="h-4 w-4 text-white/65" />
          </button>
        </nav>
      </div>
    </header>
  );
}
