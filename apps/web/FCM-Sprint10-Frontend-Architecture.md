# Football Club Manager (FCM)
## Sprint 10 — Frontend Architecture & Premium UI System
### Architecture Document v1.0

---

## 0. Document Purpose

This document is the engineering team's single source of truth for the FCM frontend build, covering Sprints 10–16. It defines architecture, design system, folder structure, routing, and the sprint roadmap. No implementation code is included — this is the blueprint that all subsequent sprints must follow.

Roles in scope (unchanged): `SUPER_ADMIN`, `CLUB_ADMIN`, `COACH`, `MEDICAL_STAFF`.

---

## PHASE 1 — FRONTEND ARCHITECTURE

### 1.1 Architectural Principles

- **Feature-first, not type-first.** Code is organized by domain (players, matches, finance) rather than by technical layer (all hooks together, all components together).
- **Server state vs. client state are strictly separated.** TanStack Query owns anything that comes from the API. Zustand owns UI/session state only (sidebar collapsed, command palette open, active club context, theme).
- **Co-location.** Each feature owns its components, hooks, schemas, and API calls. Shared/reusable code only gets promoted to `shared/` once it's used by 2+ features.
- **Thin pages, fat features.** Route files (`page.tsx`) are orchestration only — they compose feature modules. Business logic never lives in `app/`.
- **RBAC is enforced at three layers**: middleware (route-level), layout (section-level), and component (action-level) — never trust a single layer.

### 1.2 Monorepo Placement

The frontend lives as a new app inside the existing Turborepo:

```
fcm-monorepo/
├── apps/
│   ├── api/                  (existing NestJS backend)
│   └── web/                  (NEW — Next.js frontend)
├── packages/
│   ├── ui/                   (NEW — shared shadcn-based component library)
│   ├── config/               (NEW — eslint, tsconfig, tailwind presets)
│   ├── types/                (NEW — shared DTO/contract types, mirrors API DTOs)
│   └── utils/                (NEW — shared pure functions: formatters, date utils)
```

Rationale: `packages/types` lets frontend and backend share contract shapes (e.g. `Player`, `Match`, `ContractDTO`) without duplication, reducing drift bugs — critical once the API surface grows.

### 1.3 Folder Structure — `apps/web`

```
apps/web/
├── src/
│   ├── app/                              # Next.js App Router (routing only)
│   │   ├── (public)/
│   │   │   ├── page.tsx                  # Landing page
│   │   │   ├── login/page.tsx
│   │   │   └── layout.tsx                # Public layout (no sidebar)
│   │   │
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx                # Authenticated shell (sidebar, topbar, command palette)
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── clubs/...
│   │   │   ├── seasons/...
│   │   │   ├── teams/...
│   │   │   ├── players/...
│   │   │   ├── staff/...
│   │   │   ├── matches/...
│   │   │   ├── trainings/...
│   │   │   ├── medical/...
│   │   │   ├── finance/...
│   │   │   └── settings/...
│   │   │
│   │   ├── api/                          # Route handlers ONLY for BFF concerns
│   │   │   └── auth/[...nextauth or custom]/route.ts
│   │   │
│   │   ├── layout.tsx                    # Root layout (fonts, providers, theme)
│   │   ├── error.tsx
│   │   ├── not-found.tsx
│   │   └── globals.css
│   │
│   ├── features/                         # Domain logic — the real application
│   │   ├── auth/
│   │   │   ├── components/               # LoginForm, RoleGate, etc.
│   │   │   ├── hooks/                    # useLogin, useSession
│   │   │   ├── api/                      # authApi.ts (TanStack Query fns)
│   │   │   ├── schemas/                  # zod schemas
│   │   │   └── types.ts
│   │   ├── clubs/
│   │   ├── seasons/
│   │   ├── teams/
│   │   ├── players/
│   │   │   ├── components/
│   │   │   │   ├── PlayerCard/
│   │   │   │   ├── PlayerTable/
│   │   │   │   ├── PlayerProfile/
│   │   │   │   └── RadarChart/
│   │   │   ├── hooks/
│   │   │   ├── api/
│   │   │   └── schemas/
│   │   ├── staff/
│   │   ├── matches/
│   │   │   ├── components/
│   │   │   │   ├── FormationBuilder/     # drag-and-drop pitch
│   │   │   │   ├── MatchTimeline/
│   │   │   │   └── LeagueTable/
│   │   ├── trainings/
│   │   ├── medical/
│   │   ├── finance/
│   │   └── settings/
│   │
│   ├── shared/                           # Cross-feature, generic, reusable
│   │   ├── components/
│   │   │   ├── layout/                   # Sidebar, Topbar, CommandPalette, Breadcrumbs
│   │   │   ├── data-display/             # DataTable, EmptyState, StatCard
│   │   │   ├── feedback/                 # Skeletons, Toasts, ErrorState
│   │   │   └── motion/                   # PageTransition, FadeIn, StaggerList
│   │   ├── hooks/                        # useDebounce, useMediaQuery, useTheme
│   │   ├── lib/
│   │   │   ├── api-client.ts              # Axios/fetch instance, interceptors
│   │   │   ├── query-client.ts            # TanStack Query config
│   │   │   └── rbac.ts                    # permission matrices + guards
│   │   └── constants/
│   │
│   ├── stores/                           # Zustand stores (UI/session state only)
│   │   ├── ui-store.ts                   # sidebar, command palette, modals
│   │   ├── theme-store.ts                # dark/light, persisted
│   │   └── active-club-store.ts          # current club context (multi-club super admin)
│   │
│   ├── middleware.ts                     # Route protection, role checks, redirects
│   └── styles/
│       └── tokens.css                    # Design tokens as CSS variables
│
├── public/
├── tailwind.config.ts
├── next.config.ts
└── package.json
```

### 1.4 Shared UI Package (`packages/ui`)

`packages/ui` wraps shadcn/ui primitives with FCM's design tokens baked in, so every app in the monorepo (and future admin tools) shares one visual language.

```
packages/ui/
├── src/
│   ├── components/        # shadcn-generated components, customized
│   ├── theme/             # tailwind preset, CSS variables, dark mode tokens
│   └── icons/             # Lucide re-exports + any custom football icons
└── package.json
```

Rule: shadcn components are generated *into* `packages/ui`, never duplicated per-app.

### 1.5 State Management Strategy

| State type | Tool | Examples |
|---|---|---|
| Server data (remote, cacheable) | TanStack Query | players list, match details, finance reports |
| Form state | React Hook Form + Zod | contract forms, player creation, formation save |
| Global UI state | Zustand | theme, sidebar collapsed, command palette open |
| Session/auth state | Zustand + httpOnly cookie | current user, role, active club |
| Ephemeral local UI | `useState`/`useReducer` | hover states, local toggles |
| URL state | Next.js searchParams | filters, pagination, active tab |

Why this split: TanStack Query already does caching, retries, and invalidation — duplicating that into Zustand causes sync bugs. Zustand stays small and fast because it never holds server data.

### 1.6 API Layer

- A single typed `apiClient` (thin Axios wrapper) handles base URL, JWT attachment, and refresh-token interception.
- Each feature exposes a `*.api.ts` file with typed functions (`getPlayers()`, `createContract()`), consumed exclusively through TanStack Query hooks (`usePlayersQuery`, `useCreateContractMutation`).
- Shared response/error envelope types live in `packages/types`, mirrored 1:1 with NestJS DTOs to prevent contract drift.
- Query keys follow a strict factory pattern (`playerKeys.list(clubId)`, `playerKeys.detail(id)`) to make cache invalidation predictable.

### 1.7 Authentication Flow

1. User submits login → API returns JWT (access + refresh) → access token stored in memory (Zustand), refresh token in httpOnly secure cookie.
2. `middleware.ts` checks for a valid session cookie on every request to `(dashboard)/*`; unauthenticated users are redirected to `/login`.
3. On load, root layout calls `useSession()` which hydrates the user + role + active club into the auth store.
4. Role-based UI gating happens via a `<RoleGate allow={[...]}>` component and a `usePermission()` hook, both backed by a single `rbac.ts` permission matrix — so permission logic is defined once, not scattered across components.
5. Token refresh is handled transparently by an Axios response interceptor; on refresh failure, the user is logged out and redirected.

### 1.8 Route Protection Layers

| Layer | Responsibility |
|---|---|
| `middleware.ts` | Block unauthenticated access to `(dashboard)` at the edge |
| Section layout (e.g. `finance/layout.tsx`) | Block roles without access to that domain entirely (e.g. `COACH` → no Finance) |
| Component (`RoleGate`, `usePermission`) | Hide/disable individual actions (e.g. only `CLUB_ADMIN` can edit salary) |

### 1.9 Layout Architecture

- **Public layout**: full-bleed, no sidebar, marketing-grade hero sections, GSAP-enhanced if needed.
- **Dashboard shell**: fixed collapsible sidebar (icon-only collapsed state), sticky topbar (breadcrumbs, search trigger, theme toggle, user menu), main content area with consistent max-width and padding scale, and a global `CommandPalette` mounted once at the shell level (`Cmd/Ctrl+K`).
- **Page-level layout pattern**: every dashboard page follows `PageHeader` (title, actions, breadcrumb) → `Content` (tabs or filters as needed) → `DataDisplay` (table/cards/charts) → consistent skeleton variants matching final layout shape to avoid layout shift.

---

## PHASE 2 — DESIGN SYSTEM

### 2.1 Design Philosophy Statement

FCM should feel like the cockpit of a professional football club — calm, precise, data-dense but never noisy. The benchmark is Linear's restraint combined with Stripe's data clarity and Attio's relational elegance. Every screen should look intentional, not assembled from a template.

### 2.2 Color System

Token-based, defined as CSS variables, with light and dark values. Hue choices stay close to football's natural palette (pitch green, deep navy night-match feel) without becoming a "sports app" cliché.

```css
/* Core neutrals (the foundation — most of the UI) */
--background, --surface, --surface-elevated, --border, --border-subtle
--text-primary, --text-secondary, --text-tertiary, --text-disabled

/* Brand */
--brand-primary     /* Deep pitch green, used sparingly: primary actions, active nav */
--brand-primary-foreground

/* Semantic */
--success, --warning, --danger, --info

/* Data/role accents (used for badges, charts — NOT backgrounds) */
--accent-gold       /* Captain, MVP, highlights */
--accent-blue       /* Coach-related data */
--accent-violet      /* Medical-related data */
```

Rules:
- Color is used to communicate meaning (status, role, alert), never decoration.
- Brand green appears in <5% of any screen — primary buttons, active states, key data points only.
- Dark mode is not "inverted light mode" — surfaces use true elevated dark grays (`#0B0D10`, `#13161A`, `#1B1F24`) with green/gold accents popping subtly against them, avoiding pure black and avoiding muddy contrast.

### 2.3 Typography System

- **Primary typeface**: Inter (or Geist, given Vercel-quality target) for UI/Latin text — exceptional at small sizes, neutral, highly legible.
- **Persian/RTL typeface**: Vazirmatn (purpose-built for UI, pairs cleanly with Inter's metrics) — mandatory for Persian-language parity with Farsi product copy.
- **Numeric/data typeface**: tabular figures enabled by default for all stats, tables, and league standings so digits align.

Scale (rem-based, restrained — not a 12-step scale):

| Token | Size | Use |
|---|---|---|
| `text-display` | 36–48px | Landing hero only |
| `text-h1` | 28px | Page titles |
| `text-h2` | 22px | Section titles |
| `text-h3` | 17px | Card titles |
| `text-body` | 14px | Default UI text |
| `text-small` | 12.5px | Meta, captions, table secondary text |
| `text-micro` | 11px | Badges, tags |

Font weight is used more than size to create hierarchy (500/600 for emphasis, 400 for body) — this is what makes "premium" UIs feel calmer than typical admin panels.

### 2.4 Spacing System

4px base unit, exposed as Tailwind scale extensions: `1=4px, 2=8px, 3=12px, 4=16px, 6=24px, 8=32px, 12=48px, 16=64px`.

Rule: never use arbitrary spacing values in components — every gap, padding, and margin maps to this scale, which is what gives the UI its "designed" rather than "assembled" feel.

### 2.5 Component Philosophy

- shadcn/ui components are the base primitive layer — never restyled ad hoc per page. All customization happens once, centrally, in `packages/ui`.
- Components default to **quiet**: subtle borders over heavy shadows, low-contrast dividers, generous whitespace.
- Every data-heavy component (tables, cards, stat blocks) has a matching **skeleton** component of identical dimensions — no spinners as a primary loading pattern.
- Empty states are designed, not an afterthought (icon + short copy + primary action), especially for first-time club setup flows.
- Buttons: max 1 primary action per view; everything else is secondary/ghost/outline.

### 2.6 Motion Philosophy

Motion is used for **orientation and feedback**, never decoration:

- **Page transitions**: 150–200ms fade + 4px translate — fast enough to feel instant, present enough to feel intentional.
- **Micro-interactions**: hover states on cards/rows (subtle scale 1.0→1.01 or background shift), button press states (scale 0.98), 100–150ms.
- **Lists**: staggered fade-in on initial data load only (max ~6 items staggered, then batch), never on every re-render.
- **Command palette**: spring-based open/close (Framer Motion `type: spring, damping: 25`) for a tactile feel.
- **Formation builder drag**: real-time, no easing delay on drag itself — only the "drop settle" gets a small spring.
- **Hard rule**: nothing animates longer than 300ms except page-level hero moments on the landing page. Anything animated must be interruptible (no animation blocks user input).

### 2.7 Dark Mode Guidelines

- Dark mode is the default for the dashboard (football staff often review data at night, in stadium environments, or under broadcast lighting).
- Implemented via CSS variables + `next-themes`, respecting system preference on first visit, persisted thereafter in `theme-store`.
- Charts and the radar chart component require separate dark/light color sets (not just inverted) to preserve readability.

### 2.8 Glass Effects Guidelines

Used sparingly and only for elevated, floating surfaces — never for base page backgrounds (which would hurt both performance and legibility):

- Command palette overlay
- Modal/dialog backdrops
- Topbar on scroll (subtle blur + transparency)
- Landing page hero cards

Implementation: `backdrop-blur-md` + low-opacity surface color + 1px subtle border — never combined with heavy drop shadows (keeps it "subtle," per requirement, not skeuomorphic).

### 2.9 Iconography

Lucide Icons exclusively, 18–20px in UI contexts, consistent stroke width (1.75px) across the entire app. No mixed icon sets.

---

## PHASE 3 — APPLICATION STRUCTURE

### 3.1 Public Area

**Landing Page** (`/`)
- Hero with product value proposition (Persian-first copy, RTL), subtle GSAP-driven entrance only here.
- Feature highlight sections (Formation Builder, Analytics, Medical Tracking, Finance) each with a visual mock.
- Social proof / commercialization framing (built for Iran Pro League scale).
- CTA → Login.

**Login Page** (`/login`)
- Centered card, club logo context (if subdomain/branding detected later), email/password via React Hook Form + Zod, inline validation, subtle error shake micro-interaction, "remember me," role-aware redirect after auth.

### 3.2 Private Dashboard Area

All routes below sit under `(dashboard)/`, share the dashboard shell, and are individually RBAC-gated at the layout level.

| Route | Primary roles | Notes |
|---|---|---|
| `/dashboard` | All | Role-specific widgets (Coach/Player/CEO/Admin variants as defined in product scope) |
| `/clubs` | SUPER_ADMIN | Club CRUD, only visible to platform-level admin |
| `/seasons` | SUPER_ADMIN, CLUB_ADMIN | Season management, competition setup |
| `/teams` | CLUB_ADMIN, COACH | Team profile, kit colors, stadium info |
| `/players` | CLUB_ADMIN, COACH, MEDICAL_STAFF (read) | List, profile, stats, radar chart |
| `/staff` | CLUB_ADMIN | Coaches/CEO contract & profile management |
| `/matches` | CLUB_ADMIN, COACH | Fixtures, results, formation builder, league table |
| `/trainings` | COACH | Session planning, attendance |
| `/medical` | MEDICAL_STAFF, COACH (read) | Injury tracking, return-to-play status |
| `/finance` | CLUB_ADMIN | Budgets, salaries, contracts |
| `/settings` | All (scoped) | Profile, theme, notification prefs; SUPER_ADMIN gets system config |

Each section follows the same internal pattern: list view → detail view → edit/create form (modal or dedicated route depending on complexity — formation builder and finance reports get dedicated routes; simple CRUD like staff uses modals).

### 3.3 Information Architecture Notes

- **Command Palette** is the fast path across all of this — searchable actions + navigation + entity search (jump to a specific player/match by name), reducing dependency on deep sidebar nesting.
- Sidebar grouping: **Overview** (Dashboard) / **Club Management** (Clubs, Seasons, Teams, Staff) / **Football Operations** (Players, Matches, Trainings) / **Care & Finance** (Medical, Finance) / **System** (Settings) — grouped by mental model, not alphabetically.

---

## PHASE 4 — IMPLEMENTATION ROADMAP

### Sprint 10 — Frontend Foundation
- Scaffold `apps/web` in Turborepo; configure Tailwind v4, TypeScript, ESLint/Prettier shared configs.
- Set up `packages/ui` with shadcn/ui init + design tokens (colors, typography, spacing from Phase 2).
- Configure dark mode (`next-themes`), RTL/LTR switching, Vazirmatn + Inter font loading.
- Set up TanStack Query provider, Zustand stores skeleton, Axios API client with interceptors.
- Establish folder structure exactly as defined in Phase 1.
- **Deliverable**: empty but fully wired app — theme toggle, RTL toggle, and a "Hello FCM" page prove the stack works end to end.

### Sprint 11 — Authentication + Layouts
- Build Login page (form, validation, error states, motion).
- Implement JWT auth flow, refresh interceptor, `middleware.ts` route protection.
- Build dashboard shell: Sidebar (collapsible, grouped nav), Topbar (breadcrumbs, theme toggle, user menu), Command Palette (Cmd/Ctrl+K) shell with static actions.
- Implement `RoleGate` + `usePermission` + `rbac.ts` permission matrix.
- **Deliverable**: full login → protected dashboard shell flow, role-aware navigation visibility.

### Sprint 12 — Dashboard UI
- Build role-specific dashboard widgets (Coach/Player/CEO/Admin variants per product spec).
- StatCard, EmptyState, Skeleton components in `shared/components`.
- Wire Command Palette to real navigation + entity search stub.
- **Deliverable**: functional, role-differentiated dashboard home page with live data.

### Sprint 13 — Club / Player / Staff Pages
- Clubs CRUD (Super Admin), Teams profile pages, Player list/detail/profile with radar chart component, Staff (Coach/CEO) contract views.
- DataTable shared component (sorting, filtering, pagination) used across all of these.
- Contract expiry warning component (<6 months rule).
- **Deliverable**: full club/team/player/staff management UI, connected to backend.

### Sprint 14 — Matches + Trainings
- Fixtures list, match detail (lineup, bench, substitutions, cards).
- Formation Builder (drag-and-drop pitch, bench panel, multi-save).
- League table (auto-calculated, live from API) + Hazfi Cup bracket visualization.
- Trainings module (session planning, attendance).
- **Deliverable**: the most interaction-heavy module fully functional — formation builder is the showcase feature.

### Sprint 15 — Medical + Finance
- Injury tracking UI, injury history timeline, suspension display, "unavailable for selection" indicators feeding back into Formation Builder.
- Finance module: budgets, salaries, contract financials, CEO-facing reports/charts.
- **Deliverable**: medical and finance fully integrated, including cross-module effects (injured players blocked in formation builder).

### Sprint 16 — Polish, Animations, Responsive, Production Readiness
- Full motion pass (Phase 2.6 guidelines applied consistently across all modules).
- Responsive audit (tablet/mobile dashboard usability for coaches on the touchline).
- Performance pass: bundle analysis, image optimization, route-level code splitting, Lighthouse targets (90+ across the board).
- Accessibility pass (contrast, keyboard nav, focus states, RTL correctness).
- Final landing page polish (GSAP hero), production env config, deployment prep for `ariyanmansoob.ir`.
- **Deliverable**: production-ready frontend, MVP launch candidate.

---

## Appendix — Open Decisions for Sprint 11 Kickoff

These should be confirmed before Sprint 11 begins, since they affect early scaffolding:

1. Auth strategy: custom JWT flow vs. NextAuth with a credentials provider against the NestJS API.
2. Whether Super Admin needs a club-switcher in the topbar (multi-club oversight) — affects `active-club-store` design now rather than retrofitted later.
3. Persian-first vs. bilingual from day one — affects whether `next-intl`/i18n scaffolding goes in at Sprint 10 or is deferred (recommended: scaffold now, populate later, since "future multilingual support" is a stated requirement).
