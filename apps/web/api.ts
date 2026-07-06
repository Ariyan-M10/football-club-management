import api from "@/lib/axios";
import {
  AuthResponse,
  Club,
  CreateClubPayload,
  CreatePlayerPayload,
  CreateSeasonPayload,
  CreateTeamPayload,
  DashboardSummary,
  ExpenseItem,
  FinanceListResponse,
  IncomeItem,
  InjuryItem,
  LoginCredentials,
  MatchListItem,
  PlayerListItem,
  Season,
  Staff,
  TeamListItem,
  TrainingItem,
  UpdateClubPayload,
  UpdatePlayerPayload,
  UpdateSeasonPayload,
  UpdateTeamPayload,
} from "@/types";

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const { data } = await api.post("/auth/login", credentials);
    return data as AuthResponse;
  },

  me: async (): Promise<AuthResponse["user"]> => {
    const { data } = await api.get("/auth/me");
    return data as AuthResponse["user"];
  },

  logout: async (): Promise<void> => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Ignore logout errors — clear local state regardless
    }
  },
};

export const playersApi = {
  list: async (): Promise<PlayerListItem[]> => {
    const { data } = await api.get("/players");
    return data as PlayerListItem[];
  },

  create: async (payload: CreatePlayerPayload): Promise<PlayerListItem> => {
    const { data } = await api.post("/players", payload);
    return data as PlayerListItem;
  },

  update: async ({
    id,
    payload,
  }: {
    id: string;
    payload: UpdatePlayerPayload;
  }): Promise<PlayerListItem> => {
    const { data } = await api.patch(`/players/${id}`, payload);
    return data as PlayerListItem;
  },

  remove: async (id: string): Promise<{ id: string; deleted: boolean }> => {
    const { data } = await api.delete(`/players/${id}`);
    return data as { id: string; deleted: boolean };
  },
};

export const teamsApi = {
  list: async (): Promise<TeamListItem[]> => {
    const { data } = await api.get("/teams");
    return data as TeamListItem[];
  },

  create: async (payload: CreateTeamPayload): Promise<TeamListItem> => {
    const { data } = await api.post("/teams", payload);
    return data as TeamListItem;
  },

  update: async ({
    id,
    payload,
  }: {
    id: string;
    payload: UpdateTeamPayload;
  }): Promise<TeamListItem> => {
    const { data } = await api.patch(`/teams/${id}`, payload);
    return data as TeamListItem;
  },

  remove: async (id: string): Promise<TeamListItem> => {
    const { data } = await api.delete(`/teams/${id}`);
    return data as TeamListItem;
  },
};

export const clubsApi = {
  list: async (): Promise<Club[]> => {
    const { data } = await api.get("/clubs");
    return data as Club[];
  },

  create: async (payload: CreateClubPayload): Promise<Club> => {
    const { data } = await api.post("/clubs", payload);
    return data as Club;
  },

  update: async ({
    id,
    payload,
  }: {
    id: string;
    payload: UpdateClubPayload;
  }): Promise<Club> => {
    const { data } = await api.patch(`/clubs/${id}`, payload);
    return data as Club;
  },

  remove: async (id: string): Promise<{ message: string }> => {
    const { data } = await api.delete(`/clubs/${id}`);
    return data as { message: string };
  },
};

export const seasonsApi = {
  list: async (): Promise<Season[]> => {
    const { data } = await api.get("/seasons");
    return data as Season[];
  },

  create: async (payload: CreateSeasonPayload): Promise<Season> => {
    const { data } = await api.post("/seasons", payload);
    return data as Season;
  },

  update: async ({
    id,
    payload,
  }: {
    id: string;
    payload: UpdateSeasonPayload;
  }): Promise<Season> => {
    const { data } = await api.patch(`/seasons/${id}`, payload);
    return data as Season;
  },

  remove: async (id: string): Promise<Season> => {
    const { data } = await api.delete(`/seasons/${id}`);
    return data as Season;
  },
};

export const staffApi = {
  list: async (): Promise<Staff[]> => {
    const { data } = await api.get("/staff");
    return data as Staff[];
  },
};

export const matchesApi = {
  listByTeam: async (teamId: string): Promise<MatchListItem[]> => {
    const { data } = await api.get(`/matches/team/${teamId}`);
    return data as MatchListItem[];
  },
};

export const dashboardApi = {
  summary: async (): Promise<DashboardSummary> => {
    const { data } = await api.get("/dashboard/summary");
    return data as DashboardSummary;
  },
};

export const financeApi = {
  income: async (): Promise<FinanceListResponse<IncomeItem>> => {
    const { data } = await api.get("/income");
    return data as FinanceListResponse<IncomeItem>;
  },

  expenses: async (): Promise<FinanceListResponse<ExpenseItem>> => {
    const { data } = await api.get("/expenses");
    return data as FinanceListResponse<ExpenseItem>;
  },
};

export const trainingsApi = {
  list: async (): Promise<FinanceListResponse<TrainingItem>> => {
    const { data } = await api.get("/trainings");
    return data as FinanceListResponse<TrainingItem>;
  },
};

export const medicalApi = {
  listByClub: async (clubId: string): Promise<InjuryItem[]> => {
    const { data } = await api.get(`/medical/injuries/club/${clubId}`);
    return data as InjuryItem[];
  },
};
