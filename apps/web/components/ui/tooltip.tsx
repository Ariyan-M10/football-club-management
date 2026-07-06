"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function TooltipProvider({
  children,
  delayDuration: _delayDuration,
}: {
  children: React.ReactNode;
  delayDuration?: number;
}) {
  return <>{children}</>;
}

export function Tooltip({ children }: { children: React.ReactNode }) {
  return <span className="relative inline-flex group">{children}</span>;
}

export function TooltipTrigger({
  children,
  asChild,
}: {
  children: React.ReactNode;
  asChild?: boolean;
}) {
  return asChild ? <>{children}</> : <span>{children}</span>;
}

export function TooltipContent({
  children,
  className,
  side: _side,
}: {
  children: React.ReactNode;
  className?: string;
  side?: "top" | "right" | "bottom" | "left";
}) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute left-full top-1/2 z-50 mr-2 hidden -translate-y-1/2 whitespace-nowrap rounded-md border border-border bg-popover px-2 py-1 text-xs text-popover-foreground shadow-md group-hover:block",
        className,
      )}
    >
      {children}
    </span>
  );
}
