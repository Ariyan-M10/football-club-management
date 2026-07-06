import { ForbiddenException } from '@nestjs/common';

import { DashboardFilterDto } from '../dto/dashboard-filter.dto';

export type JwtUser = {
  userId: string;
  role:
    | 'SUPER_ADMIN'
    | 'CLUB_ADMIN'
    | 'COACH'
    | 'STAFF'
    | 'PLAYER';

  clubId: string | null;
};

export function resolveClubScope(
  user: JwtUser,
  filter?: DashboardFilterDto,
): string | undefined {
  if (user.role === 'SUPER_ADMIN') {
    return filter?.clubId;
  }

  if (
    filter?.clubId &&
    filter.clubId !== user.clubId
  ) {
    throw new ForbiddenException(
      'You cannot query another club data',
    );
  }

  return user.clubId ?? undefined;
}

export function buildDateRange(
  startDate?: string,
  endDate?: string,
) {
  if (!startDate && !endDate) {
    return undefined;
  }

  return {
    ...(startDate
      ? {
          gte: new Date(startDate),
        }
      : {}),

    ...(endDate
      ? {
          lte: new Date(endDate),
        }
      : {}),
  };
}

export function monthKey(
  date: Date,
): string {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1,
  ).padStart(2, '0');

  return `${year}-${month}`;
}

export function safeRate(
  numerator: number,
  denominator: number,
  decimals = 2,
): number {
  if (!denominator) {
    return 0;
  }

  return Number(
    (
      (numerator / denominator) *
      100
    ).toFixed(decimals),
  );
}

export function round(
  value: number,
  decimals = 2,
): number {
  return Number(
    value.toFixed(decimals),
  );
}

export function safeNumber(
  value: unknown,
): number {
  if (
    value === null ||
    value === undefined
  ) {
    return 0;
  }

  return Number(value);
}