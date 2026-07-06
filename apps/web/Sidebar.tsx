"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Calendar,
  CalendarDays,
  Settings,
  ChevronRight,
  Shield,
  Building2,
  Dumbbell,
  HeartPulse,
  Wallet,
  LogOut,
  UserCog,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/ui";
import { useAuthStore } from "@/store/auth";
import { useLogout } from "@/lib/auth/hooks";
import { roleLabel } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { NavItem } from "@/types";

const navItems: NavItem[] = [
  {
    label: "داشبورد",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "باشگاه‌ها",
    href: "/dashboard/clubs",
    icon: Building2,
    roles: ["SUPER_ADMIN", "CLUB_ADMIN"],
  },
  {
    label: "فصل‌ها",
    href: "/dashboard/seasons",
    icon: CalendarDays,
    roles: ["SUPER_ADMIN", "CLUB_ADMIN"],
  },
  {
    label: "بازیکنان",
    href: "/dashboard/players",
    icon: Users,
  },
  {
    label: "تیم‌ها",
    href: "/dashboard/teams",
    icon: Shield,
    roles: ["SUPER_ADMIN", "CLUB_ADMIN"],
  },
  {
    label: "مسابقات",
    href: "/dashboard/matches",
    icon: Calendar,
  },
  {
    label: "مالی",
    href: "/dashboard/finance",
    icon: Wallet,
    roles: ["SUPER_ADMIN", "CLUB_ADMIN", "COACH", "STAFF"],
  },
  {
    label: "تمرین‌ها",
    href: "/dashboard/trainings",
    icon: Dumbbell,
  },
  {
    label: "پزشکی",
    href: "/dashboard/medical",
    icon: HeartPulse,
    roles: ["SUPER_ADMIN", "CLUB_ADMIN", "COACH", "STAFF"],
  },
  {
    label: "کادر باشگاه",
    href: "/dashboard/staff",
    icon: UserCog,
    roles: ["SUPER_ADMIN", "CLUB_ADMIN"],
  },
  {
    label: "تنظیمات",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const { user } = useAuthStore();
  const logout = useLogout();

  const visibleItems = navItems.filter(
    (item) => !item.roles || (user && item.roles.includes(user.role)),
  );

  const sidebarWidth = sidebarCollapsed ? 64 : 240;

  return (
    <TooltipProvider delayDuration={200}>
      <motion.aside
        animate={{ width: sidebarWidth }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className="relative flex flex-col border-l border-border bg-card/50 backdrop-blur-sm shrink-0 overflow-hidden"
      >
        <div className="flex items-center h-14 px-4 border-b border-border shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-primary" />
            </div>
            <AnimatePresence>
              {!sidebarCollapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="font-bold text-sm whitespace-nowrap overflow-hidden"
                >
                  Football Club Manager
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>

        <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
          {visibleItems.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            const Icon = item.icon;

            const navButton = (
              <Link
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                  "hover:bg-accent hover:text-accent-foreground",
                  isActive
                    ? "bg-primary/10 text-primary border border-primary/20"
                    : "text-muted-foreground",
                  sidebarCollapsed && "justify-center px-0",
                )}
              >
                <Icon
                  className={cn(
                    "w-4 h-4 shrink-0",
                    isActive ? "text-primary" : "text-muted-foreground",
                  )}
                />
                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.15 }}
                      className="whitespace-nowrap overflow-hidden"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {item.badge && !sidebarCollapsed && (
                  <span className="mr-auto text-xs bg-primary/10 text-primary rounded-full px-2 py-0.5">
                    {item.badge}
                  </span>
                )}
              </Link>
            );

            return sidebarCollapsed ? (
              <Tooltip key={item.href}>
                <TooltipTrigger asChild>{navButton}</TooltipTrigger>
                <TooltipContent side="left" className="font-medium">
                  {item.label}
                </TooltipContent>
              </Tooltip>
            ) : (
              <div key={item.href}>{navButton}</div>
            );
          })}
        </nav>

        <div className="border-t border-border p-2 space-y-1 shrink-0">
          {user && !sidebarCollapsed && (
            <div className="flex items-center gap-3 px-3 py-2 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                {user.firstName?.[0]}
                {user.lastName?.[0]}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {roleLabel(user.role)}
                </p>
              </div>
            </div>
          )}

          <button
            onClick={() => logout.mutate()}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground",
              "hover:bg-destructive/10 hover:text-destructive transition-colors w-full",
              sidebarCollapsed && "justify-center px-0",
            )}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <AnimatePresence>
              {!sidebarCollapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.15 }}
                  className="whitespace-nowrap overflow-hidden"
                >
                  خروج
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>

        <button
          onClick={toggleSidebar}
          className={cn(
            "absolute top-[58px] -left-3 z-10",
            "w-6 h-6 rounded-full bg-card border border-border",
            "flex items-center justify-center",
            "hover:bg-accent transition-colors shadow-sm",
          )}
          aria-label={sidebarCollapsed ? "باز کردن منو" : "بستن منو"}
        >
          <motion.span
            animate={{ rotate: sidebarCollapsed ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronRight className="w-3 h-3 text-muted-foreground" />
          </motion.span>
        </button>
      </motion.aside>
    </TooltipProvider>
  );
}
