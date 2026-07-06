"use client";

import { useEffect, useCallback } from "react";
import { Command } from "cmdk";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Calendar,
  CalendarDays,
  Settings,
  UserCog,
  Shield,
  Building2,
  Dumbbell,
  HeartPulse,
  Wallet,
  LogOut,
} from "lucide-react";
import { useUIStore } from "@/store/ui";
import { useAuthStore } from "@/store/auth";
import { useLogout } from "@/lib/auth/hooks";
import type { Role } from "@/types";

type CommandItem = {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  roles?: Role[];
};

const COMMANDS: { group: string; items: CommandItem[] }[] = [
  {
    group: "ناوبری",
    items: [
      { label: "داشبورد", icon: LayoutDashboard, href: "/dashboard" },
      { label: "باشگاه‌ها", icon: Building2, href: "/dashboard/clubs" },
      { label: "فصل‌ها", icon: CalendarDays, href: "/dashboard/seasons" },
      { label: "بازیکنان", icon: Users, href: "/dashboard/players" },
      { label: "تیم‌ها", icon: Shield, href: "/dashboard/teams" },
      { label: "مسابقات", icon: Calendar, href: "/dashboard/matches" },
      {
        label: "مالی",
        icon: Wallet,
        href: "/dashboard/finance",
        roles: ["SUPER_ADMIN", "CLUB_ADMIN", "COACH", "STAFF"],
      },
      { label: "تمرین‌ها", icon: Dumbbell, href: "/dashboard/trainings" },
      {
        label: "پزشکی",
        icon: HeartPulse,
        href: "/dashboard/medical",
        roles: ["SUPER_ADMIN", "CLUB_ADMIN", "COACH", "STAFF"],
      },
      { label: "کادر باشگاه", icon: UserCog, href: "/dashboard/staff" },
      { label: "تنظیمات", icon: Settings, href: "/dashboard/settings" },
    ],
  },
];

export function CommandPalette() {
  const { commandOpen, openCommand, closeCommand } = useUIStore();
  const { user } = useAuthStore();
  const router = useRouter();
  const logout = useLogout();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        commandOpen ? closeCommand() : openCommand();
      }
      if (e.key === "Escape") closeCommand();
    },
    [commandOpen, openCommand, closeCommand],
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const handleNavigate = (href: string) => {
    router.push(href);
    closeCommand();
  };

  return (
    <AnimatePresence>
      {commandOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            onClick={closeCommand}
          />

          <motion.div
            key="panel"
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
            className="fixed top-[20%] left-1/2 -translate-x-1/2 z-50 w-full max-w-lg"
          >
            <Command
              className="glass rounded-xl border border-border shadow-2xl overflow-hidden"
              dir="rtl"
            >
              <div className="flex items-center border-b border-border px-4">
                <Command.Input
                  placeholder="جستجو یا انجام دستور..."
                  className="flex-1 h-12 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  autoFocus
                />
              </div>

              <Command.List className="max-h-72 overflow-y-auto p-2">
                <Command.Empty className="py-8 text-center text-sm text-muted-foreground">
                  نتیجه‌ای یافت نشد
                </Command.Empty>

                {COMMANDS.map((group) => (
                  <Command.Group
                    key={group.group}
                    heading={group.group}
                    className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:font-medium"
                  >
                    {group.items
                      .filter(
                        (item) =>
                          !item.roles || (user && item.roles.includes(user.role)),
                      )
                      .map((item) => {
                        const Icon = item.icon;
                        return (
                          <Command.Item
                            key={item.label}
                            value={item.label}
                            onSelect={() => handleNavigate(item.href)}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm cursor-pointer data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
                          >
                            <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
                            {item.label}
                          </Command.Item>
                        );
                      })}
                  </Command.Group>
                ))}

                <Command.Group
                  heading="عملیات"
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:font-medium"
                >
                  <Command.Item
                    value="خروج"
                    onSelect={() => {
                      closeCommand();
                      logout.mutate();
                    }}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm cursor-pointer text-destructive data-[selected=true]:bg-destructive/10"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    خروج از سیستم
                  </Command.Item>
                </Command.Group>
              </Command.List>

              <div className="border-t border-border px-4 py-2 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <kbd className="bg-muted rounded px-1.5 py-0.5 font-mono text-[10px]">
                    ↑↓
                  </kbd>
                  انتخاب
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="bg-muted rounded px-1.5 py-0.5 font-mono text-[10px]">
                    ↵
                  </kbd>
                  اجرا
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="bg-muted rounded px-1.5 py-0.5 font-mono text-[10px]">
                    Esc
                  </kbd>
                  بستن
                </span>
              </div>
            </Command>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
