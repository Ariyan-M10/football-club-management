"use client";

import { AlertCircle, Calendar } from "lucide-react";
import { useMatchesByTeam, useTeams } from "@/hooks";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import type { BackendMatchStatus, MatchListItem } from "@/types";

const statusLabels: Record<BackendMatchStatus, string> = {
  SCHEDULED: "برنامه‌ریزی‌شده",
  LIVE: "در حال برگزاری",
  FINISHED: "پایان‌یافته",
};

function formatValue(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  return String(value);
}

function formatDate(value: string | null | undefined) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function MatchesPage() {
  const teamsQuery = useTeams();
  const selectedTeamId = teamsQuery.data?.[0]?.id;
  const matchesQuery = useMatchesByTeam(selectedTeamId);
  const isLoading = teamsQuery.isLoading || matchesQuery.isLoading;
  const isError = teamsQuery.isError || matchesQuery.isError;
  const matches = matchesQuery.data;

  if (isLoading) {
    return <MatchesLoading />;
  }

  if (isError) {
    return (
      <section className="space-y-6">
        <PageHeader title="مسابقات" description="لیست مسابقات تیم انتخاب‌شده" />
        <EmptyState
          icon={AlertCircle}
          title="خطا در دریافت مسابقات"
          description="دریافت اطلاعات مسابقات از سرور با مشکل مواجه شد."
        />
      </section>
    );
  }

  if (!selectedTeamId) {
    return (
      <section className="space-y-6">
        <PageHeader title="مسابقات" description="لیست مسابقات تیم انتخاب‌شده" />
        <EmptyState
          icon={Calendar}
          title="تیمی برای نمایش مسابقات وجود ندارد"
          description="برای نمایش مسابقات، ابتدا باید حداقل یک تیم در باشگاه ثبت شده باشد."
        />
      </section>
    );
  }

  if (!matches?.length) {
    return (
      <section className="space-y-6">
        <PageHeader title="مسابقات" description="لیست مسابقات تیم انتخاب‌شده" />
        <EmptyState
          icon={Calendar}
          title="هنوز مسابقه‌ای ثبت نشده است"
          description="بعدا امکان افزودن و مدیریت مسابقات از همین بخش اضافه می‌شود."
        />
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <PageHeader title="مسابقات" description="لیست مسابقات تیم انتخاب‌شده" />
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="h-11 px-4 text-right font-medium">
                    تیم میزبان
                  </th>
                  <th className="h-11 px-4 text-right font-medium">
                    تیم مهمان
                  </th>
                  <th className="h-11 px-4 text-right font-medium">نتیجه</th>
                  <th className="h-11 px-4 text-right font-medium">زمان</th>
                  <th className="h-11 px-4 text-right font-medium">وضعیت</th>
                  <th className="h-11 px-4 text-right font-medium">
                    محل برگزاری
                  </th>
                </tr>
              </thead>
              <tbody>
                {matches.map((match) => (
                  <MatchRow key={match.id} match={match} />
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function MatchRow({ match }: { match: MatchListItem }) {
  return (
    <tr className="border-b border-border last:border-b-0">
      <td className="px-4 py-3 font-medium text-foreground">
        {formatValue(match.homeTeam?.name)}
      </td>
      <td className="px-4 py-3 font-medium text-foreground">
        {formatValue(match.awayTeam?.name)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {match.scoreHome} - {match.scoreAway}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatDate(match.dateTime)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {statusLabels[match.status] ?? match.status}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatValue(match.venue)}
      </td>
    </tr>
  );
}

function MatchesLoading() {
  return (
    <section className="space-y-6">
      <PageHeader title="مسابقات" description="لیست مسابقات تیم انتخاب‌شده" />
      <Card>
        <CardContent className="space-y-3 p-6">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    </section>
  );
}
