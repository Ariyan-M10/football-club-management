import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a date string to Persian locale */
export function formatDatePersian(dateStr: string): string {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

/** Format a date string to Gregorian for display */
export function formatDate(
  dateStr: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    ...options,
  }).format(new Date(dateStr));
}

/** Get initials from a full name */
export function getInitials(firstName: string, lastName: string): string {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
}

/** Translate player position to Persian */
export function positionLabel(position: string): string {
  const map: Record<string, string> = {
    GOALKEEPER: "دروازه‌بان",
    DEFENDER: "مدافع",
    MIDFIELDER: "هافبک",
    FORWARD: "مهاجم",
  };
  return map[position] ?? position;
}

/** Translate player status to Persian */
export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    ACTIVE: "فعال",
    INJURED: "مصدوم",
    SUSPENDED: "محروم",
    INACTIVE: "غیرفعال",
    SCHEDULED: "برنامه‌ریزی‌شده",
    LIVE: "در حال بازی",
    FINISHED: "پایان‌یافته",
    POSTPONED: "به تعویق افتاده",
    CANCELLED: "لغو شده",
  };
  return map[status] ?? status;
}

/** Translate role to Persian */
export function roleLabel(role: string): string {
  const map: Record<string, string> = {
    SUPER_ADMIN: "ادمین کل",
    CLUB_ADMIN: "ادمین باشگاه",
    COACH: "مربی",
    STAFF: "کادر",
    PLAYER: "بازیکن",
  };
  return map[role] ?? role;
}

/** Sleep utility for dev */
export const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));
