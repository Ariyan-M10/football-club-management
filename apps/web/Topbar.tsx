"use client";

import { useTheme } from "next-themes";
import { Search, Sun, Moon, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUIStore } from "@/store/ui";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface TopbarProps {
  title?: string;
}

export function Topbar({ title }: TopbarProps) {
  const { openCommand } = useUIStore();
  const { theme, setTheme } = useTheme();

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="h-14 flex items-center justify-between px-6 border-b border-border bg-card/30 backdrop-blur-sm shrink-0"
    >
      {/* Page title */}
      <div>
        {title && (
          <h1 className="text-sm font-semibold text-foreground">{title}</h1>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Search trigger */}
        <button
          onClick={openCommand}
          className={cn(
            "flex items-center gap-2 px-3 h-9 rounded-lg text-sm",
            "bg-muted/50 border border-border text-muted-foreground",
            "hover:bg-muted hover:text-foreground transition-colors",
            "min-w-[180px]",
          )}
        >
          <Search className="w-3.5 h-3.5 shrink-0" />
          <span className="flex-1 text-right">جستجو...</span>
          <kbd className="text-xs bg-background border border-border rounded px-1.5 py-0.5 font-mono">
            ⌘K
          </kbd>
        </button>

        {/* Notifications */}
        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9 text-muted-foreground"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary" />
        </Button>

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 text-muted-foreground"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          <Sun className="w-4 h-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute w-4 h-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">تغییر تم</span>
        </Button>
      </div>
    </motion.header>
  );
}
