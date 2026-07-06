"use client";

import { type FormEvent, useState } from "react";
import { AlertCircle, Building2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import {
  useClubs,
  useCreateClub,
  useDeleteClub,
  useUpdateClub,
} from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import type { Club } from "@/types";

type ClubFormState = {
  name: string;
  city: string;
  logoUrl: string;
};

const initialFormState: ClubFormState = {
  name: "",
  city: "",
  logoUrl: "",
};

function formatValue(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  return String(value);
}

function getErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof error.response === "object" &&
    error.response !== null &&
    "data" in error.response
  ) {
    const data = error.response.data as { message?: string | string[] };

    if (Array.isArray(data.message)) {
      return data.message.join("، ");
    }

    if (data.message) {
      return data.message;
    }
  }

  return "عملیات با خطا مواجه شد. لطفا دوباره تلاش کنید.";
}

function createFormState(club: Club): ClubFormState {
  return {
    name: club.name,
    city: club.city ?? "",
    logoUrl: club.logoUrl ?? "",
  };
}

function normalizeOptionalValue(value: string) {
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

export default function ClubsPage() {
  const { data: clubs, isLoading, isError } = useClubs();
  const createClub = useCreateClub();
  const updateClub = useUpdateClub();
  const deleteClub = useDeleteClub();
  const [editingClub, setEditingClub] = useState<Club | null>(null);
  const [form, setForm] = useState<ClubFormState>(initialFormState);

  const isSubmitting = createClub.isPending || updateClub.isPending;
  const formError = createClub.error ?? updateClub.error;

  function resetForm() {
    setEditingClub(null);
    setForm(initialFormState);
    createClub.reset();
    updateClub.reset();
  }

  function handleEdit(club: Club) {
    createClub.reset();
    updateClub.reset();
    setEditingClub(club);
    setForm(createFormState(club));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload = {
      name: form.name.trim(),
      city: normalizeOptionalValue(form.city),
      logoUrl: normalizeOptionalValue(form.logoUrl),
    };

    if (editingClub) {
      updateClub.mutate(
        { id: editingClub.id, payload },
        {
          onSuccess: resetForm,
        },
      );
      return;
    }

    createClub.mutate(payload, {
      onSuccess: resetForm,
    });
  }

  function handleDelete(club: Club) {
    const confirmed = window.confirm(`آیا از حذف باشگاه ${club.name} مطمئن هستید؟`);

    if (!confirmed) {
      return;
    }

    deleteClub.mutate(club.id, {
      onSuccess: () => {
        if (editingClub?.id === club.id) {
          resetForm();
        }
      },
    });
  }

  if (isLoading) {
    return <ClubsLoading />;
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="باشگاه‌ها"
        description="افزودن، ویرایش و حذف باشگاه‌های ثبت‌شده"
      />

      <Card>
        <CardContent className="p-6">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  {editingClub ? "ویرایش باشگاه" : "افزودن باشگاه"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  اطلاعات بعد از ثبت در دیتابیس ذخیره و جدول به‌روزرسانی می‌شود.
                </p>
              </div>
              {editingClub && (
                <Button type="button" variant="ghost" onClick={resetForm}>
                  <X className="ml-2 h-4 w-4" />
                  لغو ویرایش
                </Button>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="name">نام باشگاه</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  maxLength={120}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">شهر</Label>
                <Input
                  id="city"
                  value={form.city}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      city: event.target.value,
                    }))
                  }
                  maxLength={80}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="logoUrl">آدرس لوگو</Label>
                <Input
                  id="logoUrl"
                  type="url"
                  value={form.logoUrl}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      logoUrl: event.target.value,
                    }))
                  }
                  placeholder="https://example.com/logo.png"
                />
              </div>

              <div className="flex items-end xl:col-start-4">
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {editingClub ? (
                    <Save className="ml-2 h-4 w-4" />
                  ) : (
                    <Plus className="ml-2 h-4 w-4" />
                  )}
                  {isSubmitting
                    ? "در حال ذخیره..."
                    : editingClub
                      ? "ذخیره تغییرات"
                      : "افزودن باشگاه"}
                </Button>
              </div>
            </div>

            {formError && (
              <p className="text-sm text-destructive">
                {getErrorMessage(formError)}
              </p>
            )}
          </form>
        </CardContent>
      </Card>

      {isError ? (
        <EmptyState
          icon={AlertCircle}
          title="خطا در دریافت باشگاه‌ها"
          description="دریافت اطلاعات باشگاه‌ها از سرور با مشکل مواجه شد."
        />
      ) : !clubs?.length ? (
        <EmptyState
          icon={Building2}
          title="هنوز باشگاهی ثبت نشده است"
          description="از فرم بالا برای ثبت اولین باشگاه استفاده کنید."
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                  <tr>
                    <th className="h-11 px-4 text-right font-medium">
                      نام باشگاه
                    </th>
                    <th className="h-11 px-4 text-right font-medium">شهر</th>
                    <th className="h-11 px-4 text-right font-medium">لوگو</th>
                    <th className="h-11 px-4 text-right font-medium">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {clubs.map((club) => (
                    <ClubRow
                      key={club.id}
                      club={club}
                      isDeleting={
                        deleteClub.isPending && deleteClub.variables === club.id
                      }
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </section>
  );
}

function ClubRow({
  club,
  isDeleting,
  onEdit,
  onDelete,
}: {
  club: Club;
  isDeleting: boolean;
  onEdit: (club: Club) => void;
  onDelete: (club: Club) => void;
}) {
  return (
    <tr className="border-b border-border last:border-b-0">
      <td className="px-4 py-3 font-medium text-foreground">
        {formatValue(club.name)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatValue(club.city)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {club.logoUrl ? (
          <a
            className="text-primary underline-offset-4 hover:underline"
            href={club.logoUrl}
            target="_blank"
            rel="noreferrer"
          >
            مشاهده
          </a>
        ) : (
          "-"
        )}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="ویرایش"
            onClick={() => onEdit(club)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="حذف"
            disabled={isDeleting}
            onClick={() => onDelete(club)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </td>
    </tr>
  );
}

function ClubsLoading() {
  return (
    <section className="space-y-6">
      <PageHeader
        title="باشگاه‌ها"
        description="افزودن، ویرایش و حذف باشگاه‌های ثبت‌شده"
      />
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
