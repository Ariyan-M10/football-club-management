import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  authApi,
  clubsApi,
  dashboardApi,
  financeApi,
  medicalApi,
  matchesApi,
  playersApi,
  seasonsApi,
  staffApi,
  teamsApi,
  trainingsApi,
} from "./api";
import { useAuthStore } from "@/store/auth";
import {
  CreateClubPayload,
  CreatePlayerPayload,
  CreateSeasonPayload,
  CreateTeamPayload,
  LoginCredentials,
  UpdateClubPayload,
  UpdatePlayerPayload,
  UpdateSeasonPayload,
  UpdateTeamPayload,
} from "@/types";

export const AUTH_KEYS = {
  me: ["auth", "me"] as const,
};

export const PLAYERS_KEYS = {
  all: ["players"] as const,
};

export const TEAMS_KEYS = {
  all: ["teams"] as const,
};

export const CLUBS_KEYS = {
  all: ["clubs"] as const,
};

export const SEASONS_KEYS = {
  all: ["seasons"] as const,
};

export const STAFF_KEYS = {
  all: ["staff"] as const,
};

export const MATCHES_KEYS = {
  byTeam: (teamId: string) => ["matches", "team", teamId] as const,
};

export const DASHBOARD_KEYS = {
  summary: ["dashboard", "summary"] as const,
};

export const FINANCE_KEYS = {
  income: ["finance", "income"] as const,
  expenses: ["finance", "expenses"] as const,
};

export const TRAININGS_KEYS = {
  all: ["trainings"] as const,
};

export const MEDICAL_KEYS = {
  byClub: (clubId: string) => ["medical", "injuries", "club", clubId] as const,
};

export function usePlayers() {
  return useQuery({
    queryKey: PLAYERS_KEYS.all,
    queryFn: playersApi.list,
  });
}

export function useCreatePlayer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePlayerPayload) => playersApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAYERS_KEYS.all });
    },
  });
}

export function useUpdatePlayer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdatePlayerPayload;
    }) => playersApi.update({ id, payload }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAYERS_KEYS.all });
    },
  });
}

export function useDeletePlayer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => playersApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAYERS_KEYS.all });
    },
  });
}

export function useTeams() {
  return useQuery({
    queryKey: TEAMS_KEYS.all,
    queryFn: teamsApi.list,
  });
}

export function useCreateTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTeamPayload) => teamsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TEAMS_KEYS.all });
    },
  });
}

export function useUpdateTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateTeamPayload;
    }) => teamsApi.update({ id, payload }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TEAMS_KEYS.all });
    },
  });
}

export function useDeleteTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => teamsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TEAMS_KEYS.all });
    },
  });
}

export function useClubs() {
  return useQuery({
    queryKey: CLUBS_KEYS.all,
    queryFn: clubsApi.list,
  });
}

export function useCreateClub() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateClubPayload) => clubsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLUBS_KEYS.all });
    },
  });
}

export function useUpdateClub() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateClubPayload;
    }) => clubsApi.update({ id, payload }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLUBS_KEYS.all });
    },
  });
}

export function useDeleteClub() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => clubsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLUBS_KEYS.all });
    },
  });
}

export function useSeasons() {
  return useQuery({
    queryKey: SEASONS_KEYS.all,
    queryFn: seasonsApi.list,
  });
}

export function useCreateSeason() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSeasonPayload) => seasonsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SEASONS_KEYS.all });
    },
  });
}

export function useUpdateSeason() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateSeasonPayload;
    }) => seasonsApi.update({ id, payload }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SEASONS_KEYS.all });
    },
  });
}

export function useDeleteSeason() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => seasonsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SEASONS_KEYS.all });
    },
  });
}

export function useStaff() {
  return useQuery({
    queryKey: STAFF_KEYS.all,
    queryFn: staffApi.list,
  });
}

export function useMatchesByTeam(teamId?: string) {
  return useQuery({
    queryKey: MATCHES_KEYS.byTeam(teamId ?? "none"),
    queryFn: () => matchesApi.listByTeam(teamId as string),
    enabled: Boolean(teamId),
  });
}

export function useDashboardSummary() {
  return useQuery({
    queryKey: DASHBOARD_KEYS.summary,
    queryFn: dashboardApi.summary,
  });
}

export function useIncome() {
  return useQuery({
    queryKey: FINANCE_KEYS.income,
    queryFn: financeApi.income,
  });
}

export function useExpenses() {
  return useQuery({
    queryKey: FINANCE_KEYS.expenses,
    queryFn: financeApi.expenses,
  });
}

export function useTrainings() {
  return useQuery({
    queryKey: TRAININGS_KEYS.all,
    queryFn: trainingsApi.list,
  });
}

export function useInjuriesByClub(clubId?: string | null) {
  return useQuery({
    queryKey: MEDICAL_KEYS.byClub(clubId ?? "none"),
    queryFn: () => medicalApi.listByClub(clubId as string),
    enabled: Boolean(clubId),
  });
}

const AUTH_COOKIE = "fcm_access_token";

function setAuthCookie(token: string) {
  document.cookie = `${AUTH_COOKIE}=${token}; Path=/; Max-Age=86400; SameSite=Lax`;
}

function clearAuthCookie() {
  document.cookie = `${AUTH_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function useMe() {
  return useQuery({
    queryKey: AUTH_KEYS.me,
    queryFn: authApi.me,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => authApi.login(credentials),
    onSuccess: (data) => {
      // Persist token
      localStorage.setItem("fcm_access_token", data.accessToken);
      localStorage.setItem("fcm_user", JSON.stringify(data.user));
      setAuthCookie(data.accessToken);

      // Update Zustand
      setAuth(data.user, data.accessToken);

      // Invalidate and seed cache
      queryClient.setQueryData(AUTH_KEYS.me, data.user);

      router.push("/dashboard");
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const { clearAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      localStorage.removeItem("fcm_access_token");
      localStorage.removeItem("fcm_user");
      clearAuthCookie();
      clearAuth();
      queryClient.clear();
      router.push("/login");
    },
  });
}
