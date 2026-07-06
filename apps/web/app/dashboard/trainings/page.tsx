"use client";

import { AlertCircle, Dumbbell } from "lucide-react";
import { useTrainings } from "@/hooks";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import type { TrainingItem } from "@/types";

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
  }).format(date);
}

function formatTime(value: string | null | undefined) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function TrainingsPage() {
  const { data, isLoading, isError } = useTrainings();
  const trainings = data?.data ?? [];

  if (isLoading) {
    return <TrainingsLoading />;
  }

  if (isError) {
    return (
      <section className="space-y-6">
        <PageHeader title="تمرین‌ها" description="لیست تمرین‌های ثبت‌شده باشگاه" />
        <EmptyState
          icon={AlertCircle}
          title="خطا در دریافت تمرین‌ها"
          description="دریافت اطلاعات تمرین‌ها از سرور با مشکل مواجه شد."
        />
      </section>
    );
  }

  if (!trainings.length) {
    return (
      <section className="space-y-6">
        <PageHeader title="تمرین‌ها" description="لیست تمرین‌های ثبت‌شده باشگاه" />
        <EmptyState
          icon={Dumbbell}
          title="هنوز تمرینی ثبت نشده است"
          description="بعدا امکان افزودن و مدیریت تمرین‌ها از همین بخش اضافه می‌شود."
        />
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <PageHeader title="تمرین‌ها" description="لیست تمرین‌های ثبت‌شده باشگاه" />
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="h-11 px-4 text-right font-medium">عنوان</th>
                  <th className="h-11 px-4 text-right font-medium">تاریخ</th>
                  <th className="h-11 px-4 text-right font-medium">شروع</th>
                  <th className="h-11 px-4 text-right font-medium">پایان</th>
                  <th className="h-11 px-4 text-right font-medium">محل</th>
                </tr>
              </thead>
              <tbody>
                {trainings.map((training) => (
                  <TrainingRow key={training.id} training={training} />
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function TrainingRow({ training }: { training: TrainingItem }) {
  return (
    <tr className="border-b border-border last:border-b-0">
      <td className="px-4 py-3 font-medium text-foreground">
        {formatValue(training.title)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatDate(training.date)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatTime(training.startTime)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatTime(training.endTime)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatValue(training.location)}
      </td>
    </tr>
  );
}

function TrainingsLoading() {
  return (
    <section className="space-y-6">
      <PageHeader title="تمرین‌ها" description="لیست تمرین‌های ثبت‌شده باشگاه" />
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
