"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("shimmer rounded-md bg-muted", className)}
      aria-hidden="true"
      {...props}
    />
  );
}

type LoadingStateProps = React.HTMLAttributes<HTMLDivElement> & {
  rows?: number;
};

export function LoadingState({ className, rows = 3, ...props }: LoadingStateProps) {
  return (
    <div className={cn("space-y-3", className)} role="status" {...props}>
      <span className="sr-only">Loading...</span>
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton
          key={index}
          className={cn("h-4", index === rows - 1 ? "w-2/3" : "w-full")}
        />
      ))}
    </div>
  );
}
