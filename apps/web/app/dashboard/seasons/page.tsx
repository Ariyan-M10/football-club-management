"use client";

import { type FormEvent, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  useClubs,
  useCreateSeason,
  useDeleteSeason,
  useSeasons,
  useUpdateSeason,
} from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import type { Club, Season } from "@/types";

type SeasonFormState = {
  name: string;
  clubId: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
};

const initialFormState: SeasonFormState = {
  name: "",
  clubId: "",
  startDate: "",
  endDate: "",
  isActive: false,
};

const selectClassName =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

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

function toDateInputValue(value: string | null | undefined) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString().slice(0, 10);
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

function createFormState(season: Season): SeasonFormState {
  return {
    name: season.name,
    clubId: season.clubId,
    startDate: toDateInputValue(season.startDate),
    endDate: toDateInputValue(season.endDate),
    isActive: season.isActive,
  };
}

export default function SeasonsPage() {
  const { data: seasons, isLoading: isSeasonsLoading, isError } = useSeasons();
  const { data: clubs, isLoading: isClubsLoading } = useClubs();
  const createSeason = useCreateSeason();
  const updateSeason = useUpdateSeason();
  const deleteSeason = useDeleteSeason();
  const [editingSeason, setEditingSeason] = useState<Season | null>(null);
  const [form, setForm] = useState<SeasonFormState>(initialFormState);

  const clubsById = useMemo(() => {
    return new Map((clubs ?? []).map((club) => [club.id, club]));
  }, [clubs]);

  const isSubmitting = createSeason.isPending || updateSeason.isPending;
  const formError = createSeason.error ?? updateSeason.error;

  function resetForm() {
    setEditingSeason(null);
    setForm(initialFormState);
    createSeason.reset();
    updateSeason.reset();
  }

  function handleEdit(season: Season) {
    createSeason.reset();
    updateSeason.reset();
    setEditingSeason(season);
    setForm(createFormState(season));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload = {
      name: form.name.trim(),
      clubId: form.clubId,
      startDate: form.startDate,
      endDate: form.endDate,
      isActive: form.isActive,
    };

    if (editingSeason) {
      updateSeason.mutate(
        { id: editingSeason.id, payload },
        {
          onSuccess: resetForm,
        },
      );
      return;
    }

    createSeason.mutate(payload, {
      onSuccess: resetForm,
    });
  }

  function handleDelete(season: Season) {
    const confirmed = window.confirm(`آیا از حذف فصل ${season.name} مطمئن هستید؟`);

    if (!confirmed) {
      return;
    }

    deleteSeason.mutate(season.id, {
      onSuccess: () => {
        if (editingSeason?.id === season.id) {
          resetForm();
        }
      },
    });
  }

  if (isSeasonsLoading) {
    return <SeasonsLoading />;
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="فصل‌ها"
        description="افزودن، ویرایش و حذف فصل‌های ثبت‌شده باشگاه"
      />

      <Card>
        <CardContent className="p-6">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  {editingSeason ? "ویرایش فصل" : "افزودن فصل"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  اطلاعات بعد از ثبت در دیتابیس ذخیره و جدول به‌روزرسانی می‌شود.
                </p>
              </div>
              {editingSeason && (
                <Button type="button" variant="ghost" onClick={resetForm}>
                  <X className="ml-2 h-4 w-4" />
                  لغو ویرایش
                </Button>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="name">نام فصل</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="مثلا 2026/27"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="clubId">باشگاه</Label>
                <select
                  id="clubId"
                  className={selectClassName}
                  value={form.clubId}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      clubId: event.target.value,
                    }))
                  }
                  disabled={isClubsLoading}
                  required
                >
                  <option value="">انتخاب باشگاه</option>
                  {(clubs ?? []).map((club) => (
                    <option key={club.id} value={club.id}>
                      {club.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="startDate">تاریخ شروع</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={form.startDate}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      startDate: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endDate">تاریخ پایان</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={form.endDate}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      endDate: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="flex min-h-10 items-center gap-3 rounded-md border border-input px-3 py-2">
                <input
                  id="isActive"
                  type="checkbox"
                  className="h-4 w-4 rounded border-input"
                  checked={form.isActive}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      isActive: event.target.checked,
                    }))
                  }
                />
                <Label htmlFor="isActive">فصل فعال</Label>
              </div>

              <div className="flex items-end md:col-span-2 xl:col-span-1 xl:col-start-4">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting || isClubsLoading || !clubs?.length}
                >
                  {editingSeason ? (
                    <Save className="ml-2 h-4 w-4" />
                  ) : (
                    <Plus className="ml-2 h-4 w-4" />
                  )}
                  {isSubmitting
                    ? "در حال ذخیره..."
                    : editingSeason
                      ? "ذخیره تغییرات"
                      : "افزودن فصل"}
                </Button>
              </div>
            </div>

            {!clubs?.length && !isClubsLoading && (
              <p className="text-sm text-destructive">
                برای افزودن فصل ابتدا باید حداقل یک باشگاه ثبت شده باشد.
              </p>
            )}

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
          title="خطا در دریافت فصل‌ها"
          description="دریافت اطلاعات فصل‌ها از سرور با مشکل مواجه شد."
        />
      ) : !seasons?.length ? (
        <EmptyState
          icon={CalendarDays}
          title="هنوز فصلی ثبت نشده است"
          description="از فرم بالا برای ثبت اولین فصل استفاده کنید."
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                  <tr>
                    <th className="h-11 px-4 text-right font-medium">نام فصل</th>
                    <th className="h-11 px-4 text-right font-medium">باشگاه</th>
                    <th className="h-11 px-4 text-right font-medium">شروع</th>
                    <th className="h-11 px-4 text-right font-medium">پایان</th>
                    <th className="h-11 px-4 text-right font-medium">وضعیت</th>
                    <th className="h-11 px-4 text-right font-medium">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {seasons.map((season) => (
                    <SeasonRow
                      key={season.id}
                      season={season}
                      club={clubsById.get(season.clubId)}
                      isDeleting={
                        deleteSeason.isPending &&
                        deleteSeason.variables === season.id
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

function SeasonRow({
  season,
  club,
  isDeleting,
  onEdit,
  onDelete,
}: {
  season: Season;
  club?: Club;
  isDeleting: boolean;
  onEdit: (season: Season) => void;
  onDelete: (season: Season) => void;
}) {
  return (
    <tr className="border-b border-border last:border-b-0">
      <td className="px-4 py-3 font-medium text-foreground">
        {formatValue(season.name)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatValue(club?.name)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatDate(season.startDate)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatDate(season.endDate)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {season.isActive ? "فعال" : "غیرفعال"}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="ویرایش"
            onClick={() => onEdit(season)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="حذف"
            disabled={isDeleting}
            onClick={() => onDelete(season)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </td>
    </tr>
  );
}

function SeasonsLoading() {
  return (
    <section className="space-y-6">
      <PageHeader
        title="فصل‌ها"
        description="افزودن، ویرایش و حذف فصل‌های ثبت‌شده باشگاه"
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
