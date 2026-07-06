"use client";

import { type FormEvent, useMemo, useState } from "react";
import { AlertCircle, Pencil, Plus, Save, Shield, Trash2, X } from "lucide-react";
import {
  useClubs,
  useCreateTeam,
  useDeleteTeam,
  useSeasons,
  useTeams,
  useUpdateTeam,
} from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import type { Club, Season, TeamListItem } from "@/types";

type TeamFormState = {
  name: string;
  clubId: string;
  seasonId: string;
  ageCategory: string;
};

const initialFormState: TeamFormState = {
  name: "",
  clubId: "",
  seasonId: "",
  ageCategory: "",
};

const selectClassName =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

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

function createFormState(team: TeamListItem): TeamFormState {
  return {
    name: team.name,
    clubId: team.clubId,
    seasonId: team.seasonId,
    ageCategory: team.ageCategory,
  };
}

export default function TeamsPage() {
  const { data: teams, isLoading: isTeamsLoading, isError } = useTeams();
  const { data: clubs, isLoading: isClubsLoading } = useClubs();
  const { data: seasons, isLoading: isSeasonsLoading } = useSeasons();
  const createTeam = useCreateTeam();
  const updateTeam = useUpdateTeam();
  const deleteTeam = useDeleteTeam();
  const [editingTeam, setEditingTeam] = useState<TeamListItem | null>(null);
  const [form, setForm] = useState<TeamFormState>(initialFormState);

  const clubsById = useMemo(() => {
    return new Map((clubs ?? []).map((club) => [club.id, club]));
  }, [clubs]);

  const seasonsById = useMemo(() => {
    return new Map((seasons ?? []).map((season) => [season.id, season]));
  }, [seasons]);

  const filteredSeasons = useMemo(() => {
    if (!form.clubId) {
      return seasons ?? [];
    }

    return (seasons ?? []).filter((season) => season.clubId === form.clubId);
  }, [form.clubId, seasons]);

  const isSubmitting = createTeam.isPending || updateTeam.isPending;
  const isFormLoading = isClubsLoading || isSeasonsLoading;
  const formError = createTeam.error ?? updateTeam.error;

  function resetForm() {
    setEditingTeam(null);
    setForm(initialFormState);
    createTeam.reset();
    updateTeam.reset();
  }

  function handleEdit(team: TeamListItem) {
    createTeam.reset();
    updateTeam.reset();
    setEditingTeam(team);
    setForm(createFormState(team));
  }

  function handleClubChange(clubId: string) {
    setForm((current) => ({
      ...current,
      clubId,
      seasonId:
        seasons?.some(
          (season) => season.id === current.seasonId && season.clubId === clubId,
        )
          ? current.seasonId
          : "",
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload = {
      name: form.name.trim(),
      clubId: form.clubId,
      seasonId: form.seasonId,
      ageCategory: form.ageCategory.trim(),
    };

    if (editingTeam) {
      updateTeam.mutate(
        { id: editingTeam.id, payload },
        {
          onSuccess: resetForm,
        },
      );
      return;
    }

    createTeam.mutate(payload, {
      onSuccess: resetForm,
    });
  }

  function handleDelete(team: TeamListItem) {
    const confirmed = window.confirm(`آیا از حذف تیم ${team.name} مطمئن هستید؟`);

    if (!confirmed) {
      return;
    }

    deleteTeam.mutate(team.id, {
      onSuccess: () => {
        if (editingTeam?.id === team.id) {
          resetForm();
        }
      },
    });
  }

  if (isTeamsLoading) {
    return <TeamsLoading />;
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="تیم‌ها"
        description="افزودن، ویرایش و حذف تیم‌های ثبت‌شده باشگاه"
      />

      <Card>
        <CardContent className="p-6">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  {editingTeam ? "ویرایش تیم" : "افزودن تیم"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  اطلاعات بعد از ثبت در دیتابیس ذخیره و جدول به‌روزرسانی می‌شود.
                </p>
              </div>
              {editingTeam && (
                <Button type="button" variant="ghost" onClick={resetForm}>
                  <X className="ml-2 h-4 w-4" />
                  لغو ویرایش
                </Button>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="name">نام تیم</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="clubId">باشگاه</Label>
                <select
                  id="clubId"
                  className={selectClassName}
                  value={form.clubId}
                  onChange={(event) => handleClubChange(event.target.value)}
                  disabled={isFormLoading}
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
                <Label htmlFor="seasonId">فصل</Label>
                <select
                  id="seasonId"
                  className={selectClassName}
                  value={form.seasonId}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      seasonId: event.target.value,
                    }))
                  }
                  disabled={isFormLoading || !form.clubId}
                  required
                >
                  <option value="">انتخاب فصل</option>
                  {filteredSeasons.map((season) => (
                    <option key={season.id} value={season.id}>
                      {season.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ageCategory">رده سنی</Label>
                <Input
                  id="ageCategory"
                  value={form.ageCategory}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      ageCategory: event.target.value,
                    }))
                  }
                  placeholder="مثلا U19"
                  required
                />
              </div>

              <div className="flex items-end md:col-span-2 xl:col-span-1 xl:col-start-4">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={
                    isSubmitting ||
                    isFormLoading ||
                    !clubs?.length ||
                    !seasons?.length
                  }
                >
                  {editingTeam ? (
                    <Save className="ml-2 h-4 w-4" />
                  ) : (
                    <Plus className="ml-2 h-4 w-4" />
                  )}
                  {isSubmitting
                    ? "در حال ذخیره..."
                    : editingTeam
                      ? "ذخیره تغییرات"
                      : "افزودن تیم"}
                </Button>
              </div>
            </div>

            {!clubs?.length && !isClubsLoading && (
              <p className="text-sm text-destructive">
                برای افزودن تیم ابتدا باید حداقل یک باشگاه ثبت شده باشد.
              </p>
            )}

            {!seasons?.length && !isSeasonsLoading && (
              <p className="text-sm text-destructive">
                برای افزودن تیم ابتدا باید حداقل یک فصل ثبت شده باشد.
              </p>
            )}

            {form.clubId && !filteredSeasons.length && !isSeasonsLoading && (
              <p className="text-sm text-destructive">
                برای باشگاه انتخاب‌شده فصلی ثبت نشده است.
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
          title="خطا در دریافت تیم‌ها"
          description="دریافت اطلاعات تیم‌ها از سرور با مشکل مواجه شد."
        />
      ) : !teams?.length ? (
        <EmptyState
          icon={Shield}
          title="هنوز تیمی ثبت نشده است"
          description="از فرم بالا برای ثبت اولین تیم استفاده کنید."
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-sm">
                <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                  <tr>
                    <th className="h-11 px-4 text-right font-medium">نام تیم</th>
                    <th className="h-11 px-4 text-right font-medium">باشگاه</th>
                    <th className="h-11 px-4 text-right font-medium">فصل</th>
                    <th className="h-11 px-4 text-right font-medium">رده سنی</th>
                    <th className="h-11 px-4 text-right font-medium">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {teams.map((team) => (
                    <TeamRow
                      key={team.id}
                      team={team}
                      club={clubsById.get(team.clubId)}
                      season={seasonsById.get(team.seasonId)}
                      isDeleting={
                        deleteTeam.isPending && deleteTeam.variables === team.id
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

function TeamRow({
  team,
  club,
  season,
  isDeleting,
  onEdit,
  onDelete,
}: {
  team: TeamListItem;
  club?: Club;
  season?: Season;
  isDeleting: boolean;
  onEdit: (team: TeamListItem) => void;
  onDelete: (team: TeamListItem) => void;
}) {
  return (
    <tr className="border-b border-border last:border-b-0">
      <td className="px-4 py-3 font-medium text-foreground">
        {formatValue(team.name)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatValue(club?.name)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatValue(season?.name)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatValue(team.ageCategory)}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="ویرایش"
            onClick={() => onEdit(team)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="حذف"
            disabled={isDeleting}
            onClick={() => onDelete(team)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </td>
    </tr>
  );
}

function TeamsLoading() {
  return (
    <section className="space-y-6">
      <PageHeader
        title="تیم‌ها"
        description="افزودن، ویرایش و حذف تیم‌های ثبت‌شده باشگاه"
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
