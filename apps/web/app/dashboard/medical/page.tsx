"use client";

import { AlertCircle, HeartPulse } from "lucide-react";
import { useInjuriesByClub } from "@/hooks";
import { useAuthStore } from "@/store/auth";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import type { InjuryItem, InjuryStatus } from "@/types";

const injuryStatusLabels: Record<InjuryStatus, string> = {
  ACTIVE: "فعال",
  RECOVERED: "بهبود یافته",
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
  }).format(date);
}

export default function MedicalPage() {
  const { user } = useAuthStore();
  const clubId = user?.clubId;
  const { data, isLoading, isError } = useInjuriesByClub(clubId);
  const injuries = data ?? [];

  if (!clubId) {
    return (
      <section className="space-y-6">
        <PageHeader title="پزشکی" description="لیست آسیب‌دیدگی‌های ثبت‌شده باشگاه" />
        <EmptyState
          icon={AlertCircle}
          title="باشگاه کاربر مشخص نیست"
          description="برای دریافت اطلاعات پزشکی، شناسه باشگاه باید در حساب کاربر وجود داشته باشد."
        />
      </section>
    );
  }

  if (isLoading) {
    return <MedicalLoading />;
  }

  if (isError) {
    return (
      <section className="space-y-6">
        <PageHeader title="پزشکی" description="لیست آسیب‌دیدگی‌های ثبت‌شده باشگاه" />
        <EmptyState
          icon={AlertCircle}
          title="خطا در دریافت اطلاعات پزشکی"
          description="دریافت لیست آسیب‌دیدگی‌ها از سرور با مشکل مواجه شد."
        />
      </section>
    );
  }

  if (!injuries.length) {
    return (
      <section className="space-y-6">
        <PageHeader title="پزشکی" description="لیست آسیب‌دیدگی‌های ثبت‌شده باشگاه" />
        <EmptyState
          icon={HeartPulse}
          title="هنوز آسیب‌دیدگی ثبت نشده است"
          description="بعدا امکان ثبت و مدیریت آسیب‌دیدگی‌ها از همین بخش اضافه می‌شود."
        />
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <PageHeader title="پزشکی" description="لیست آسیب‌دیدگی‌های ثبت‌شده باشگاه" />
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="h-11 px-4 text-right font-medium">نوع آسیب</th>
                  <th className="h-11 px-4 text-right font-medium">وضعیت</th>
                  <th className="h-11 px-4 text-right font-medium">تاریخ آسیب</th>
                  <th className="h-11 px-4 text-right font-medium">بازگشت مورد انتظار</th>
                  <th className="h-11 px-4 text-right font-medium">بازگشت واقعی</th>
                  <th className="h-11 px-4 text-right font-medium">توضیحات</th>
                </tr>
              </thead>
              <tbody>
                {injuries.map((injury) => (
                  <InjuryRow key={injury.id} injury={injury} />
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function InjuryRow({ injury }: { injury: InjuryItem }) {
  return (
    <tr className="border-b border-border last:border-b-0">
      <td className="px-4 py-3 font-medium text-foreground">
        {formatValue(injury.injuryType)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {injuryStatusLabels[injury.status] ?? injury.status}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatDate(injury.injuryDate)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatDate(injury.expectedReturnDate)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatDate(injury.actualReturnDate)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatValue(injury.description)}
      </td>
    </tr>
  );
}

function MedicalLoading() {
  return (
    <section className="space-y-6">
      <PageHeader title="پزشکی" description="لیست آسیب‌دیدگی‌های ثبت‌شده باشگاه" />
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
