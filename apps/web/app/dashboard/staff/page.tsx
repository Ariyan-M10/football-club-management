"use client";

import { AlertCircle, UserCog } from "lucide-react";
import { useStaff } from "@/hooks";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import type { Staff, StaffRole } from "@/types";

const staffRoleLabels: Record<StaffRole, string> = {
  HEAD_COACH: "سرمربی",
  ASSISTANT_COACH: "مربی دستیار",
  GOALKEEPER_COACH: "مربی دروازه‌بان‌ها",
  FITNESS_COACH: "مربی بدنساز",
  DOCTOR: "پزشک",
  PHYSIO: "فیزیوتراپیست",
  ANALYST: "آنالیزور",
  MANAGER: "مدیر تیم",
};

function formatValue(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  return String(value);
}

function formatRole(role: StaffRole | null | undefined) {
  if (!role) {
    return "-";
  }

  return staffRoleLabels[role] ?? role;
}

export default function StaffPage() {
  const { data: staff, isLoading, isError } = useStaff();

  if (isLoading) {
    return <StaffLoading />;
  }

  if (isError) {
    return (
      <section className="space-y-6">
        <PageHeader title="کادر باشگاه" description="لیست اعضای کادر ثبت‌شده" />
        <EmptyState
          icon={AlertCircle}
          title="خطا در دریافت کادر باشگاه"
          description="دریافت اطلاعات کادر باشگاه از سرور با مشکل مواجه شد."
        />
      </section>
    );
  }

  if (!staff?.length) {
    return (
      <section className="space-y-6">
        <PageHeader title="کادر باشگاه" description="لیست اعضای کادر ثبت‌شده" />
        <EmptyState
          icon={UserCog}
          title="هنوز عضوی ثبت نشده است"
          description="بعدا امکان افزودن و مدیریت کادر باشگاه از همین بخش اضافه می‌شود."
        />
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <PageHeader title="کادر باشگاه" description="لیست اعضای کادر ثبت‌شده" />
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="h-11 px-4 text-right font-medium">نام</th>
                  <th className="h-11 px-4 text-right font-medium">نقش</th>
                  <th className="h-11 px-4 text-right font-medium">ایمیل</th>
                  <th className="h-11 px-4 text-right font-medium">تلفن</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((member) => (
                  <StaffRow key={member.id} member={member} />
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function StaffRow({ member }: { member: Staff }) {
  const fullName = `${member.firstName ?? ""} ${member.lastName ?? ""}`.trim();

  return (
    <tr className="border-b border-border last:border-b-0">
      <td className="px-4 py-3 font-medium text-foreground">
        {formatValue(fullName)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatRole(member.role)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatValue(member.email)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatValue(member.phone)}
      </td>
    </tr>
  );
}

function StaffLoading() {
  return (
    <section className="space-y-6">
      <PageHeader title="کادر باشگاه" description="لیست اعضای کادر ثبت‌شده" />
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
