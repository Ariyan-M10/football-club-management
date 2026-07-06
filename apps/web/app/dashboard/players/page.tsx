"use client";

import { type FormEvent, useMemo, useState } from "react";
import { AlertCircle, Pencil, Plus, Save, Trash2, Users, X } from "lucide-react";
import {
  useCreatePlayer,
  useDeletePlayer,
  usePlayers,
  useTeams,
  useUpdatePlayer,
} from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  BackendPlayerPosition,
  PlayerListItem,
  TeamListItem,
} from "@/types";

type PlayerFormState = {
  teamId: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  nationality: string;
  position: BackendPlayerPosition;
  jerseyNumber: string;
};

const initialFormState: PlayerFormState = {
  teamId: "",
  firstName: "",
  lastName: "",
  birthDate: "",
  nationality: "",
  position: "GK",
  jerseyNumber: "",
};

const positionLabels: Record<BackendPlayerPosition, string> = {
  GK: "دروازه‌بان",
  CB: "دفاع وسط",
  LB: "دفاع چپ",
  RB: "دفاع راست",
  CDM: "هافبک دفاعی",
  CM: "هافبک میانی",
  CAM: "هافبک هجومی",
  LW: "وینگر چپ",
  RW: "وینگر راست",
  ST: "مهاجم",
};

const positionOptions = Object.entries(positionLabels) as [
  BackendPlayerPosition,
  string,
][];

const selectClassName =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

function formatValue(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  return String(value);
}

function formatBirthDate(value: string | null | undefined) {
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

function formatPosition(position: BackendPlayerPosition | null | undefined) {
  if (!position) {
    return "-";
  }

  return positionLabels[position] ?? position;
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

function createFormState(player: PlayerListItem): PlayerFormState {
  return {
    teamId: player.teamId,
    firstName: player.firstName,
    lastName: player.lastName,
    birthDate: toDateInputValue(player.birthDate),
    nationality: player.nationality,
    position: player.position,
    jerseyNumber: String(player.jerseyNumber),
  };
}

export default function PlayersPage() {
  const { data: players, isLoading: isPlayersLoading, isError } = usePlayers();
  const { data: teams, isLoading: isTeamsLoading } = useTeams();
  const createPlayer = useCreatePlayer();
  const updatePlayer = useUpdatePlayer();
  const deletePlayer = useDeletePlayer();
  const [editingPlayer, setEditingPlayer] = useState<PlayerListItem | null>(null);
  const [form, setForm] = useState<PlayerFormState>(initialFormState);

  const teamsById = useMemo(() => {
    return new Map((teams ?? []).map((team) => [team.id, team]));
  }, [teams]);

  const isSubmitting = createPlayer.isPending || updatePlayer.isPending;
  const formError = createPlayer.error ?? updatePlayer.error;

  function resetForm() {
    setEditingPlayer(null);
    setForm(initialFormState);
    createPlayer.reset();
    updatePlayer.reset();
  }

  function handleEdit(player: PlayerListItem) {
    createPlayer.reset();
    updatePlayer.reset();
    setEditingPlayer(player);
    setForm(createFormState(player));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const jerseyNumber = Number(form.jerseyNumber);
    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      birthDate: form.birthDate,
      nationality: form.nationality.trim(),
      position: form.position,
      jerseyNumber,
    };

    if (editingPlayer) {
      updatePlayer.mutate(
        { id: editingPlayer.id, payload },
        {
          onSuccess: resetForm,
        },
      );
      return;
    }

    createPlayer.mutate(
      { ...payload, teamId: form.teamId },
      {
        onSuccess: resetForm,
      },
    );
  }

  function handleDelete(player: PlayerListItem) {
    const fullName = `${player.firstName} ${player.lastName}`.trim();
    const confirmed = window.confirm(`آیا از حذف ${fullName} مطمئن هستید؟`);

    if (!confirmed) {
      return;
    }

    deletePlayer.mutate(player.id, {
      onSuccess: () => {
        if (editingPlayer?.id === player.id) {
          resetForm();
        }
      },
    });
  }

  if (isPlayersLoading) {
    return <PlayersLoading />;
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="بازیکنان"
        description="افزودن، ویرایش و حذف بازیکنان ثبت‌شده باشگاه"
      />

      <Card>
        <CardContent className="p-6">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  {editingPlayer ? "ویرایش بازیکن" : "افزودن بازیکن"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  اطلاعات بعد از ثبت در دیتابیس ذخیره و جدول به‌روزرسانی می‌شود.
                </p>
              </div>
              {editingPlayer && (
                <Button type="button" variant="ghost" onClick={resetForm}>
                  <X className="ml-2 h-4 w-4" />
                  لغو ویرایش
                </Button>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="teamId">تیم</Label>
                <select
                  id="teamId"
                  className={selectClassName}
                  value={form.teamId}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      teamId: event.target.value,
                    }))
                  }
                  required
                  disabled={isTeamsLoading || Boolean(editingPlayer)}
                >
                  <option value="">انتخاب تیم</option>
                  {(teams ?? []).map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="firstName">نام</Label>
                <Input
                  id="firstName"
                  value={form.firstName}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      firstName: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName">نام خانوادگی</Label>
                <Input
                  id="lastName"
                  value={form.lastName}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      lastName: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="jerseyNumber">شماره پیراهن</Label>
                <Input
                  id="jerseyNumber"
                  type="number"
                  min={1}
                  max={99}
                  value={form.jerseyNumber}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      jerseyNumber: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="position">پوزیشن</Label>
                <select
                  id="position"
                  className={selectClassName}
                  value={form.position}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      position: event.target.value as BackendPlayerPosition,
                    }))
                  }
                  required
                >
                  {positionOptions.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="nationality">ملیت</Label>
                <Input
                  id="nationality"
                  value={form.nationality}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      nationality: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="birthDate">تاریخ تولد</Label>
                <Input
                  id="birthDate"
                  type="date"
                  value={form.birthDate}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      birthDate: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="flex items-end">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting || isTeamsLoading || !teams?.length}
                >
                  {editingPlayer ? (
                    <Save className="ml-2 h-4 w-4" />
                  ) : (
                    <Plus className="ml-2 h-4 w-4" />
                  )}
                  {isSubmitting
                    ? "در حال ذخیره..."
                    : editingPlayer
                      ? "ذخیره تغییرات"
                      : "افزودن بازیکن"}
                </Button>
              </div>
            </div>

            {!teams?.length && !isTeamsLoading && (
              <p className="text-sm text-destructive">
                برای افزودن بازیکن ابتدا باید حداقل یک تیم ثبت شده باشد.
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
          title="خطا در دریافت بازیکنان"
          description="دریافت اطلاعات بازیکنان از سرور با مشکل مواجه شد."
        />
      ) : !players?.length ? (
        <EmptyState
          icon={Users}
          title="هنوز بازیکنی ثبت نشده است"
          description="از فرم بالا برای ثبت اولین بازیکن استفاده کنید."
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                  <tr>
                    <th className="h-11 px-4 text-right font-medium">
                      شماره پیراهن
                    </th>
                    <th className="h-11 px-4 text-right font-medium">
                      نام بازیکن
                    </th>
                    <th className="h-11 px-4 text-right font-medium">تیم</th>
                    <th className="h-11 px-4 text-right font-medium">پوزیشن</th>
                    <th className="h-11 px-4 text-right font-medium">ملیت</th>
                    <th className="h-11 px-4 text-right font-medium">
                      تاریخ تولد
                    </th>
                    <th className="h-11 px-4 text-right font-medium">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {players.map((player) => (
                    <PlayerRow
                      key={player.id}
                      player={player}
                      team={teamsById.get(player.teamId)}
                      isDeleting={
                        deletePlayer.isPending &&
                        deletePlayer.variables === player.id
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

function PlayerRow({
  player,
  team,
  isDeleting,
  onEdit,
  onDelete,
}: {
  player: PlayerListItem;
  team?: TeamListItem;
  isDeleting: boolean;
  onEdit: (player: PlayerListItem) => void;
  onDelete: (player: PlayerListItem) => void;
}) {
  const fullName = `${player.firstName ?? ""} ${player.lastName ?? ""}`.trim();

  return (
    <tr className="border-b border-border last:border-b-0">
      <td className="px-4 py-3 text-foreground">
        {formatValue(player.jerseyNumber)}
      </td>
      <td className="px-4 py-3 font-medium text-foreground">
        {formatValue(fullName)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatValue(team?.name)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatPosition(player.position)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatValue(player.nationality)}
      </td>
      <td className="px-4 py-3 text-muted-foreground">
        {formatBirthDate(player.birthDate)}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="ویرایش"
            onClick={() => onEdit(player)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="حذف"
            disabled={isDeleting}
            onClick={() => onDelete(player)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </td>
    </tr>
  );
}

function PlayersLoading() {
  return (
    <section className="space-y-6">
      <PageHeader
        title="بازیکنان"
        description="افزودن، ویرایش و حذف بازیکنان ثبت‌شده باشگاه"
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
