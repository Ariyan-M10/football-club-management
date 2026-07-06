"use client";

import { Activity, AlertCircle, Shield, UserCog, Users } from "lucide-react";
import { useDashboardSummary } from "@/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/store/auth";

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data: summary, isLoading, isError } = useDashboardSummary();

  if (isLoading) {
    return <DashboardLoading />;
  }

  if (isError) {
    return (
      <section className="space-y-6">
        <PageHeader
          title="داشبورد"
          description="نمای کلی وضعیت باشگاه و تیم‌ها"
        />
        <EmptyState
          icon={AlertCircle}
          title="خطا در دریافت اطلاعات داشبورد"
          description="دریافت آمار داشبورد از سرور با مشکل مواجه شد."
        />
      </section>
    );
  }

  if (!summary) {
    return (
      <section className="space-y-6">
        <PageHeader
          title="داشبورد"
          description="نمای کلی وضعیت باشگاه و تیم‌ها"
        />
        <EmptyState
          icon={Activity}
          title="داده‌ای برای نمایش وجود ندارد"
          description="پس از ثبت اطلاعات باشگاه، آمار کلی در این بخش نمایش داده می‌شود."
        />
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="داشبورد"
        description="نمای کلی وضعیت باشگاه و تیم‌ها"
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="تیم‌ها" value={summary.teams} icon={Shield} />
        <StatCard title="بازیکنان" value={summary.players} icon={Users} />
        <StatCard title="کادر باشگاه" value={summary.staff} icon={UserCog} />
        <StatCard
          title="مصدومیت‌های فعال"
          value={summary.activeInjuries}
          icon={Activity}
        />
      </div>

      {user && (
        <Card>
          <CardHeader>
            <CardTitle>کاربر فعال</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            <p className="font-medium text-foreground">
              {user.name ?? `${user.firstName} ${user.lastName}`}
            </p>
            <p className="mt-1 text-muted-foreground">{user.email}</p>
          </CardContent>
        </Card>
      )}
    </section>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-6">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-2 text-3xl font-bold text-foreground">{value}</p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </CardContent>
    </Card>
  );
}

function DashboardLoading() {
  return (
    <section className="space-y-6">
      <PageHeader
        title="داشبورد"
        description="نمای کلی وضعیت باشگاه و تیم‌ها"
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="space-y-4 p-6">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
