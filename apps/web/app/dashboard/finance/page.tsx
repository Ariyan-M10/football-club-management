"use client";

import { AlertCircle, Banknote, Receipt, Wallet } from "lucide-react";
import { useExpenses, useIncome } from "@/hooks";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  ExpenseCategory,
  ExpenseItem,
  IncomeCategory,
  IncomeItem,
} from "@/types";

const incomeCategoryLabels: Record<IncomeCategory, string> = {
  SPONSORSHIP: "اسپانسرینگ",
  TICKET_SALES: "فروش بلیت",
  MERCHANDISE: "فروش محصولات",
  MEMBERSHIP_FEES: "حق عضویت",
  DONATIONS: "کمک مالی",
  OTHER: "سایر",
};

const expenseCategoryLabels: Record<ExpenseCategory, string> = {
  SALARY: "حقوق",
  EQUIPMENT: "تجهیزات",
  TRANSPORTATION: "حمل‌ونقل",
  MEDICAL: "پزشکی",
  FOOD: "تغذیه",
  ACCOMMODATION: "اقامت",
  OTHER: "سایر",
};

function toNumber(value: string | number | null | undefined) {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? amount : 0;
}

function formatMoney(value: string | number | null | undefined) {
  return new Intl.NumberFormat("fa-IR").format(toNumber(value));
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

export default function FinancePage() {
  const incomeQuery = useIncome();
  const expensesQuery = useExpenses();

  const isLoading = incomeQuery.isLoading || expensesQuery.isLoading;
  const isError = incomeQuery.isError || expensesQuery.isError;
  const income = incomeQuery.data?.data ?? [];
  const expenses = expensesQuery.data?.data ?? [];

  const totalIncome = income.reduce((sum, item) => sum + toNumber(item.amount), 0);
  const totalExpenses = expenses.reduce(
    (sum, item) => sum + toNumber(item.amount),
    0,
  );
  const net = totalIncome - totalExpenses;

  if (isLoading) {
    return <FinanceLoading />;
  }

  if (isError) {
    return (
      <section className="space-y-6">
        <PageHeader title="مالی" description="خلاصه درآمدها و هزینه‌های باشگاه" />
        <EmptyState
          icon={AlertCircle}
          title="خطا در دریافت اطلاعات مالی"
          description="دریافت اطلاعات مالی از سرور با مشکل مواجه شد."
        />
      </section>
    );
  }

  if (!income.length && !expenses.length) {
    return (
      <section className="space-y-6">
        <PageHeader title="مالی" description="خلاصه درآمدها و هزینه‌های باشگاه" />
        <EmptyState
          icon={Wallet}
          title="هنوز داده مالی ثبت نشده است"
          description="پس از ثبت درآمد یا هزینه، خلاصه مالی در این بخش نمایش داده می‌شود."
        />
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <PageHeader title="مالی" description="خلاصه درآمدها و هزینه‌های باشگاه" />

      <div className="grid gap-4 md:grid-cols-3">
        <FinanceStat title="درآمد" value={totalIncome} icon={Banknote} />
        <FinanceStat title="هزینه" value={totalExpenses} icon={Receipt} />
        <FinanceStat title="مانده" value={net} icon={Wallet} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <IncomeTable income={income} />
        <ExpensesTable expenses={expenses} />
      </div>
    </section>
  );
}

function FinanceStat({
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
          <p className="mt-2 text-2xl font-bold text-foreground">
            {formatMoney(value)}
          </p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </CardContent>
    </Card>
  );
}

function IncomeTable({ income }: { income: IncomeItem[] }) {
  return (
    <Card>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="border-b border-border bg-muted/40 text-muted-foreground">
              <tr>
                <th className="h-11 px-4 text-right font-medium">عنوان درآمد</th>
                <th className="h-11 px-4 text-right font-medium">دسته</th>
                <th className="h-11 px-4 text-right font-medium">مبلغ</th>
                <th className="h-11 px-4 text-right font-medium">تاریخ</th>
              </tr>
            </thead>
            <tbody>
              {income.map((item) => (
                <tr key={item.id} className="border-b border-border last:border-b-0">
                  <td className="px-4 py-3 font-medium text-foreground">
                    {item.title}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {incomeCategoryLabels[item.category] ?? item.category}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatMoney(item.amount)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(item.incomeDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function ExpensesTable({ expenses }: { expenses: ExpenseItem[] }) {
  return (
    <Card>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="border-b border-border bg-muted/40 text-muted-foreground">
              <tr>
                <th className="h-11 px-4 text-right font-medium">عنوان هزینه</th>
                <th className="h-11 px-4 text-right font-medium">دسته</th>
                <th className="h-11 px-4 text-right font-medium">مبلغ</th>
                <th className="h-11 px-4 text-right font-medium">تاریخ</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((item) => (
                <tr key={item.id} className="border-b border-border last:border-b-0">
                  <td className="px-4 py-3 font-medium text-foreground">
                    {item.title}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {expenseCategoryLabels[item.category] ?? item.category}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatMoney(item.amount)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(item.expenseDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function FinanceLoading() {
  return (
    <section className="space-y-6">
      <PageHeader title="مالی" description="خلاصه درآمدها و هزینه‌های باشگاه" />
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="space-y-4 p-6">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="space-y-3 p-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    </section>
  );
}
