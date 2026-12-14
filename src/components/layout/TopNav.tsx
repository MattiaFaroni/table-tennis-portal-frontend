import {
  Crown,
  LayoutDashboard,
  LogOut,
  Menu,
  SlidersVertical,
  Swords,
  Users,
} from "lucide-react";

import { Link, useLocation } from "react-router-dom";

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
  const location = useLocation();

  const isAdmin =
    user?.role === "ADMIN" || profileQuery.data?.data?.role === "ADMIN";

  const visibleNavItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <header className="mb-4 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.24)] sm:px-4">
      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src="/android-chrome-192x192.png"
            alt=""
            aria-hidden="true"
            className="h-10 w-10 shrink-0 object-contain"
          />

          <div className="min-w-0">
            <p className="truncate text-xs font-semibold tracking-tight text-[var(--app-text)]">
              Table Tennis Portal
            </p>

            <p className="hidden text-xs text-[var(--app-muted)] sm:block">
              Track matches, ratings and performance
            </p>
          </div>
        </div>

        <nav
          aria-label="Main navigation"
          className="flex items-center gap-1.5 sm:gap-2"
        >
          <DropdownMenu>
            <DropdownMenuTrigger
              className="group inline-flex h-11 items-center gap-2 rounded-full border border-transparent px-3 text-xs text-[var(--app-muted)] transition-colors duration-200 hover:bg-[var(--app-active)] hover:text-[var(--app-text)] focus-visible:ring-2 focus-visible:ring-[var(--app-accent)] focus-visible:outline-none motion-reduce:transition-none lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu aria-hidden="true" className="h-4 w-4" />
              Menu
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="border border-[var(--app-border)] bg-[var(--app-surface)] text-[var(--app-text)]"
            >
              {visibleNavItems.map((item) => {
                const isActive = location.pathname.startsWith(item.path);

                return (
                  <DropdownMenuItem
                    key={`${item.label}-${item.path}`}
                    asChild
                    className={cn(
                      "min-h-11 cursor-pointer text-[var(--app-muted)] focus:bg-[var(--app-active)] focus:text-[var(--app-text)]",
                      isActive &&
                        "bg-[var(--app-active)] text-[var(--app-text)]"
                    )}
                  >
                    <Link
                      to={item.path}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {item.icon}
                      {item.label}
                    </Link>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="hidden items-center gap-1 lg:flex">
            {visibleNavItems.map((item) => {
              const isActive = location.pathname.startsWith(item.path);

              return (
                <Link
                  key={`${item.label}-${item.path}`}
                  to={item.path}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex h-10 items-center gap-2 rounded-full border px-3 text-xs transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[var(--app-accent)] focus-visible:outline-none motion-reduce:transition-none xl:px-4",
                    isActive
                      ? "border-[var(--app-border)] bg-[var(--app-active)] text-[var(--app-text)]"
                      : "border-transparent text-[var(--app-muted)] hover:bg-white/[0.04] hover:text-[var(--app-text)]"
                  )}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
            className="inline-flex h-11 w-11 items-center justify-center gap-2 rounded-full border border-transparent text-[var(--app-muted)] transition-colors duration-200 hover:border-[var(--app-border)] hover:bg-[var(--app-active)] hover:text-[var(--app-text)] focus-visible:ring-2 focus-visible:ring-[var(--app-accent)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none lg:h-10 lg:w-auto lg:px-3"
            aria-label={logoutMutation.isPending ? "Signing out" : "Logout"}
            title="Logout"
          >
            <LogOut aria-hidden="true" className="h-4 w-4" />
            <span className="hidden text-xs lg:inline">Logout</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
