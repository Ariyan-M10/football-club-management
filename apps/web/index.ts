// ─── Auth ────────────────────────────────────────────────────────────────────

export type Role = "SUPER_ADMIN" | "CLUB_ADMIN" | "COACH" | "STAFF" | "PLAYER";

export interface User {
  id: string;
  userId?: string;
  name?: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  clubId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

// ─── API ─────────────────────────────────────────────────────────────────────

export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface DashboardSummary {
  teams: number;
  players: number;
  staff: number;
  activeInjuries: number;
}

export interface FinanceListMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface FinanceListResponse<T> {
  data: T[];
  meta: FinanceListMeta;
}

export interface TrainingItem {
  id: string;
  clubId: string;
  title: string;
  description: string | null;
  date: string;
  startTime: string;
  endTime: string;
  location: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export type InjuryStatus = "ACTIVE" | "RECOVERED";

export interface InjuryItem {
  id: string;
  playerId: string;
  clubId: string;
  injuryType: string;
  description: string | null;
  injuryDate: string;
  expectedReturnDate: string | null;
  actualReturnDate: string | null;
  status: InjuryStatus;
  medicalNotes: string | null;
  createdById: string;
  updatedById: string | null;
  createdAt: string;
  updatedAt: string;
}

export type IncomeCategory =
  | "SPONSORSHIP"
  | "TICKET_SALES"
  | "MERCHANDISE"
  | "MEMBERSHIP_FEES"
  | "DONATIONS"
  | "OTHER";

export type ExpenseCategory =
  | "SALARY"
  | "EQUIPMENT"
  | "TRANSPORTATION"
  | "MEDICAL"
  | "FOOD"
  | "ACCOMMODATION"
  | "OTHER";

export interface IncomeItem {
  id: string;
  clubId: string;
  title: string;
  description: string | null;
  amount: string;
  category: IncomeCategory;
  incomeDate: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseItem {
  id: string;
  clubId: string;
  title: string;
  description: string | null;
  amount: string;
  category: ExpenseCategory;
  expenseDate: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Club ────────────────────────────────────────────────────────────────────

export interface Club {
  id: string;
  name: string;
  city: string | null;
  logoUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export type CreateClubPayload = {
  name: string;
  city?: string;
  logoUrl?: string;
};

export type UpdateClubPayload = Partial<CreateClubPayload>;

export interface TeamListItem {
  id: string;
  clubId: string;
  seasonId: string;
  name: string;
  ageCategory: string;
  createdAt: string;
  updatedAt: string;
}

export type CreateTeamPayload = {
  name: string;
  clubId: string;
  seasonId: string;
  ageCategory: string;
};

export type UpdateTeamPayload = Partial<CreateTeamPayload>;

export interface Season {
  id: string;
  clubId: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CreateSeasonPayload = {
  name: string;
  clubId: string;
  startDate: string;
  endDate: string;
  isActive?: boolean;
};

export type UpdateSeasonPayload = Partial<CreateSeasonPayload>;

// ─── Player ──────────────────────────────────────────────────────────────────

export type PlayerPosition =
  | "GOALKEEPER"
  | "DEFENDER"
  | "MIDFIELDER"
  | "FORWARD";

export type PlayerStatus = "ACTIVE" | "INJURED" | "SUSPENDED" | "INACTIVE";

export interface Player {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  position: PlayerPosition;
  jerseyNumber?: number;
  status: PlayerStatus;
  clubId: string;
  createdAt: string;
  updatedAt: string;
}

export type BackendPlayerPosition =
  | "GK"
  | "CB"
  | "LB"
  | "RB"
  | "CDM"
  | "CM"
  | "CAM"
  | "LW"
  | "RW"
  | "ST";

export interface PlayerListItem {
  id: string;
  teamId: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  nationality: string;
  position: BackendPlayerPosition;
  jerseyNumber: number;
  createdAt: string;
  updatedAt: string;
}

export type CreatePlayerPayload = {
  teamId: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  nationality: string;
  position: BackendPlayerPosition;
  jerseyNumber: number;
};

export type UpdatePlayerPayload = Partial<Omit<CreatePlayerPayload, "teamId">>;

// ─── Staff ───────────────────────────────────────────────────────────────────

export type StaffRole =
  | "HEAD_COACH"
  | "ASSISTANT_COACH"
  | "GOALKEEPER_COACH"
  | "FITNESS_COACH"
  | "DOCTOR"
  | "PHYSIO"
  | "ANALYST"
  | "MANAGER";

export interface Staff {
  id: string;
  teamId: string;
  firstName: string;
  lastName: string;
  role: StaffRole;
  phone: string | null;
  email: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Match ───────────────────────────────────────────────────────────────────

export type MatchStatus =
  | "SCHEDULED"
  | "LIVE"
  | "FINISHED"
  | "POSTPONED"
  | "CANCELLED";

export interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeScore?: number;
  awayScore?: number;
  date: string;
  venue?: string;
  status: MatchStatus;
  clubId: string;
  createdAt: string;
  updatedAt: string;
}

export type BackendMatchStatus = "SCHEDULED" | "LIVE" | "FINISHED";

export interface MatchListItem {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  seasonId: string;
  dateTime: string;
  status: BackendMatchStatus;
  scoreHome: number;
  scoreAway: number;
  venue: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  homeTeam: TeamListItem;
  awayTeam: TeamListItem;
  season: Season;
}

// ─── UI ──────────────────────────────────────────────────────────────────────

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  roles?: Role[];
}

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  action: () => void;
  keywords?: string[];
}
