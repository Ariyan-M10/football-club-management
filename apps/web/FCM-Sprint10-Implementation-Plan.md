# Football Club Manager (FCM)
## Sprint 10 — Implementation Plan
### Frontend Foundation + Authentication + Premium Dashboard Shell

---

## 0. Constraints Locked

Before anything is written, these decisions are fixed:

| Decision | Answer |
|---|---|
| Auth strategy | Custom JWT — no NextAuth |
| Multi-club switching | Not implemented |
| Multi-language scaffold | Deferred — Persian only for now |
| Dark / Light | Dark mode default, toggle available |
| RTL | Persian RTL layout from day one |
| Backend contracts | Untouched |
| Roles | `SUPER_ADMIN`, `CLUB_ADMIN`, `COACH`, `MEDICAL_STAFF` — no changes |

---

## 1. Monorepo Placement

Sprint 10 creates three new packages inside the existing Turborepo:

```
fcm-monorepo/
├── apps/
│   ├── api/                ← existing NestJS backend (DO NOT TOUCH)
│   └── web/                ← NEW (this sprint)
├── packages/
│   ├── ui/                 ← NEW (shared component library)
│   └── types/              ← NEW (shared TS types, mirrors API DTOs)
└── turbo.json              ← update pipeline to include "web"
```

---

## 2. Complete Folder Structure

### `apps/web`

```
apps/web/
├── src/
│   │
│   ├── app/                                  # Next.js App Router — routing ONLY
│   │   ├── (public)/
│   │   │   ├── layout.tsx                    # Public shell — no sidebar
│   │   │   ├── page.tsx                      # Landing page (minimal in Sprint 10)
│   │   │   └── login/
│   │   │       └── page.tsx                  # Login page
│   │   │
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx                    # Dashboard shell (sidebar + topbar)
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx
│   │   │   ├── clubs/
│   │   │   │   └── page.tsx
│   │   │   ├── seasons/
│   │   │   │   └── page.tsx
│   │   │   ├── teams/
│   │   │   │   └── page.tsx
│   │   │   ├── players/
│   │   │   │   └── page.tsx
│   │   │   ├── staff/
│   │   │   │   └── page.tsx
│   │   │   ├── matches/
│   │   │   │   └── page.tsx
│   │   │   ├── trainings/
│   │   │   │   └── page.tsx
│   │   │   ├── medical/
│   │   │   │   └── page.tsx
│   │   │   ├── finance/
│   │   │   │   └── page.tsx
│   │   │   └── settings/
│   │   │       └── page.tsx
│   │   │
│   │   ├── layout.tsx                        # Root layout (fonts, providers, theme)
│   │   ├── globals.css                       # Design tokens, base styles
│   │   ├── error.tsx
│   │   └── not-found.tsx
│   │
│   ├── features/                             # Domain modules — the real application
│   │   └── auth/
│   │       ├── components/
│   │       │   ├── LoginForm.tsx
│   │       │   └── RoleGate.tsx
│   │       ├── hooks/
│   │       │   ├── useLogin.ts
│   │       │   └── useSession.ts
│   │       ├── api/
│   │       │   └── auth.api.ts               # POST /auth/login, logout
│   │       ├── schemas/
│   │       │   └── login.schema.ts           # Zod schema
│   │       └── types.ts
│   │
│   ├── shared/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar/
│   │   │   │   │   ├── Sidebar.tsx
│   │   │   │   │   ├── SidebarLink.tsx
│   │   │   │   │   ├── SidebarGroup.tsx
│   │   │   │   │   └── SidebarCollapseButton.tsx
│   │   │   │   ├── Topbar/
│   │   │   │   │   ├── Topbar.tsx
│   │   │   │   │   ├── Breadcrumbs.tsx
│   │   │   │   │   ├── ThemeToggle.tsx
│   │   │   │   │   ├── UserMenu.tsx
│   │   │   │   │   └── NotificationBell.tsx
│   │   │   │   └── CommandPalette/
│   │   │   │       ├── CommandPalette.tsx
│   │   │   │       ├── CommandPaletteItem.tsx
│   │   │   │       └── useCommandPalette.ts
│   │   │   ├── data-display/
│   │   │   │   ├── StatCard.tsx
│   │   │   │   ├── DataTable.tsx
│   │   │   │   └── EmptyState.tsx
│   │   │   ├── feedback/
│   │   │   │   ├── SkeletonCard.tsx
│   │   │   │   ├── LoadingState.tsx
│   │   │   │   └── PageError.tsx
│   │   │   ├── navigation/
│   │   │   │   └── PageHeader.tsx
│   │   │   └── motion/
│   │   │       ├── PageTransition.tsx
│   │   │       ├── FadeIn.tsx
│   │   │       └── StaggerList.tsx
│   │   ├── hooks/
│   │   │   ├── useDebounce.ts
│   │   │   ├── useMediaQuery.ts
│   │   │   └── useKeyboardShortcut.ts
│   │   └── lib/
│   │       ├── api-client.ts                 # Axios instance + interceptors
│   │       ├── query-client.ts               # TanStack Query config
│   │       ├── rbac.ts                       # Permission matrix + role checks
│   │       └── utils.ts                      # cn(), formatters, date helpers
│   │
│   ├── stores/
│   │   ├── ui.store.ts                       # sidebar open/collapsed, command palette
│   │   ├── auth.store.ts                     # current user, role, tokens (in-memory)
│   │   └── theme.store.ts                    # dark/light, persisted to localStorage
│   │
│   ├── styles/
│   │   └── tokens.css                        # CSS custom properties (design tokens)
│   │
│   └── middleware.ts                         # Edge route protection
│
├── public/
│   ├── fonts/                                # Vazirmatn woff2 files
│   └── logo.svg
│
├── tailwind.config.ts
├── next.config.ts
├── tsconfig.json
├── .eslintrc.json
├── .prettierrc
└── package.json
```

### `packages/ui`

```
packages/ui/
├── src/
│   ├── components/                           # shadcn primitives, FCM-customized
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── dialog.tsx
│   │   ├── badge.tsx
│   │   ├── avatar.tsx
│   │   ├── separator.tsx
│   │   ├── tooltip.tsx
│   │   ├── skeleton.tsx
│   │   └── toast.tsx
│   └── index.ts                              # barrel export
├── tailwind.preset.ts                        # shared TW tokens for all apps
└── package.json
```

### `packages/types`

```
packages/types/
├── src/
│   ├── auth.types.ts                         # LoginRequest, AuthUser, JwtPayload
│   ├── club.types.ts
│   ├── player.types.ts
│   ├── match.types.ts
│   ├── medical.types.ts
│   ├── finance.types.ts
│   └── index.ts
└── package.json
```

---

## 3. Complete File Manifest

Every file that must exist by end of Sprint 10, with its purpose:

### Configuration files

| File | Purpose |
|---|---|
| `turbo.json` | Add `web` to pipeline |
| `apps/web/next.config.ts` | App Router, image domains, env vars |
| `apps/web/tailwind.config.ts` | Import shared preset, extend with app-level tokens |
| `apps/web/tsconfig.json` | Path aliases (`@/` → `src/`) |
| `apps/web/.eslintrc.json` | Extends shared config from `packages/config` |
| `apps/web/.prettierrc` | Extends shared Prettier config |
| `apps/web/src/app/globals.css` | Import Tailwind, CSS variable tokens, font faces |

### Root layout & providers

| File | Purpose |
|---|---|
| `apps/web/src/app/layout.tsx` | Root layout: `<html dir="rtl" lang="fa">`, font variables, theme provider, TanStack Query provider, Zustand init |
| `apps/web/src/app/error.tsx` | Global error boundary |
| `apps/web/src/app/not-found.tsx` | 404 page |
| `apps/web/src/middleware.ts` | Edge middleware: protect `(dashboard)/*`, redirect unauthenticated → `/login` |

### Public routes

| File | Purpose |
|---|---|
| `apps/web/src/app/(public)/layout.tsx` | Minimal layout, no sidebar |
| `apps/web/src/app/(public)/page.tsx` | Landing page placeholder |
| `apps/web/src/app/(public)/login/page.tsx` | Login page (composes `LoginForm`) |

### Dashboard routes (stub pages, Sprint 10)

| File | Purpose |
|---|---|
| `apps/web/src/app/(dashboard)/layout.tsx` | Dashboard shell: composes `Sidebar` + `Topbar` + `CommandPalette` |
| `apps/web/src/app/(dashboard)/dashboard/page.tsx` | Dashboard stub with `PageHeader` + `SkeletonCard` grid |
| `apps/web/src/app/(dashboard)/clubs/page.tsx` | Stub |
| `apps/web/src/app/(dashboard)/seasons/page.tsx` | Stub |
| `apps/web/src/app/(dashboard)/teams/page.tsx` | Stub |
| `apps/web/src/app/(dashboard)/players/page.tsx` | Stub |
| `apps/web/src/app/(dashboard)/staff/page.tsx` | Stub |
| `apps/web/src/app/(dashboard)/matches/page.tsx` | Stub |
| `apps/web/src/app/(dashboard)/trainings/page.tsx` | Stub |
| `apps/web/src/app/(dashboard)/medical/page.tsx` | Stub |
| `apps/web/src/app/(dashboard)/finance/page.tsx` | Stub |
| `apps/web/src/app/(dashboard)/settings/page.tsx` | Stub |

> Stub pages are intentionally minimal in Sprint 10. Their job is to prove routing, RBAC, layout composition, and motion transitions all work end-to-end. Content comes in Sprints 12–15.

### Auth feature

| File | Purpose |
|---|---|
| `features/auth/api/auth.api.ts` | `loginApi(dto)` → `POST /auth/login`, `logoutApi()` |
| `features/auth/schemas/login.schema.ts` | Zod schema: `{ email, password }` |
| `features/auth/hooks/useLogin.ts` | RHF + Zod + TanStack Mutation wrapping `loginApi` |
| `features/auth/hooks/useSession.ts` | Reads `auth.store`, exposes `user`, `role`, `isAuthenticated` |
| `features/auth/components/LoginForm.tsx` | Full login form: inputs, validation, submit, error display, motion |
| `features/auth/components/RoleGate.tsx` | `<RoleGate allow={[Role.COACH]}> ... </RoleGate>` |
| `features/auth/types.ts` | Re-exports from `packages/types/auth.types.ts` |

### Shared layout components

| File | Purpose |
|---|---|
| `shared/components/layout/Sidebar/Sidebar.tsx` | Collapsible sidebar shell with Framer Motion animate |
| `shared/components/layout/Sidebar/SidebarLink.tsx` | Nav item with active state, icon, label, role-check |
| `shared/components/layout/Sidebar/SidebarGroup.tsx` | Section grouping (Overview / Management / Football / etc.) |
| `shared/components/layout/Sidebar/SidebarCollapseButton.tsx` | Toggle button with rotate animation |
| `shared/components/layout/Topbar/Topbar.tsx` | Sticky top bar shell |
| `shared/components/layout/Topbar/Breadcrumbs.tsx` | Auto-generated from `usePathname()` |
| `shared/components/layout/Topbar/ThemeToggle.tsx` | Sun/Moon icon button, `next-themes` integration |
| `shared/components/layout/Topbar/UserMenu.tsx` | Avatar dropdown: profile link, logout |
| `shared/components/layout/Topbar/NotificationBell.tsx` | Placeholder bell icon (badge stub for future) |
| `shared/components/layout/CommandPalette/CommandPalette.tsx` | Modal overlay with Framer Motion spring |
| `shared/components/layout/CommandPalette/CommandPaletteItem.tsx` | Single result row |
| `shared/components/layout/CommandPalette/useCommandPalette.ts` | Ctrl+K binding, open/close state |

### Shared data & feedback components

| File | Purpose |
|---|---|
| `shared/components/data-display/StatCard.tsx` | Icon + label + value + trend badge |
| `shared/components/data-display/DataTable.tsx` | Sortable, filterable, paginated table primitive |
| `shared/components/data-display/EmptyState.tsx` | Illustration + copy + CTA |
| `shared/components/feedback/SkeletonCard.tsx` | Skeleton that matches `StatCard` dimensions |
| `shared/components/feedback/LoadingState.tsx` | Full-area spinner for initial page loads |
| `shared/components/feedback/PageError.tsx` | Error with retry action |
| `shared/components/navigation/PageHeader.tsx` | Title + description + action slot + breadcrumb |

### Motion components

| File | Purpose |
|---|---|
| `shared/components/motion/PageTransition.tsx` | Wraps page content with fade + translate |
| `shared/components/motion/FadeIn.tsx` | Reusable fade-in on mount |
| `shared/components/motion/StaggerList.tsx` | Staggered children entrance |

### Stores

| File | Purpose |
|---|---|
| `stores/auth.store.ts` | `user`, `accessToken`, `role` — in-memory, populated on login |
| `stores/ui.store.ts` | `sidebarCollapsed`, `commandPaletteOpen` |
| `stores/theme.store.ts` | `theme` — persisted via Zustand `persist` middleware |

### Shared lib

| File | Purpose |
|---|---|
| `shared/lib/api-client.ts` | Axios instance, `baseURL` from `NEXT_PUBLIC_API_URL`, request interceptor (attach JWT), response interceptor (401 → logout) |
| `shared/lib/query-client.ts` | TanStack Query `QueryClient` with `staleTime`, `retry`, and `onError` defaults |
| `shared/lib/rbac.ts` | Permission matrix: `const permissions: Record<Role, Route[]>` + `canAccess(role, route)` + `usePermission(route)` |
| `shared/lib/utils.ts` | `cn()` (clsx + tailwind-merge), `formatDate()`, `formatCurrency()` in Persian locale |

### Styles

| File | Purpose |
|---|---|
| `src/styles/tokens.css` | All CSS custom properties (see Design Tokens section below) |
| `src/app/globals.css` | `@import tokens.css`, Tailwind directives, font-face declarations |

---

## 4. Design Tokens (CSS Variables)

Defined once in `tokens.css`, used in Tailwind config as `var(--token-name)`. This is the source of truth — not hardcoded hex values inside components.

```
Dark mode surface stack:
  --bg-base:           #09090B    (page background)
  --bg-surface:        #111113    (card / panel background)
  --bg-elevated:       #1A1A1F    (dropdown, modal, popover)
  --bg-overlay:        #222228    (hover states on surfaces)

Borders:
  --border-default:    #27272A
  --border-subtle:     #1F1F23
  --border-strong:     #3F3F46

Text:
  --text-primary:      #FAFAFA
  --text-secondary:    #A1A1AA
  --text-tertiary:     #71717A
  --text-disabled:     #52525B

Brand (pitch green family):
  --brand:             #16A34A    (primary actions, active nav)
  --brand-hover:       #15803D
  --brand-subtle:      rgba(22,163,74,0.12)  (backgrounds)
  --brand-foreground:  #FFFFFF

Accents:
  --accent-gold:       #F59E0B    (captain badge, highlights)
  --accent-gold-subtle: rgba(245,158,11,0.12)
  --accent-blue:       #3B82F6    (coach-type data)
  --accent-violet:     #8B5CF6    (medical data)

Semantic:
  --success:           #22C55E
  --warning:           #F59E0B
  --danger:            #EF4444
  --info:              #3B82F6

Light mode (overrides — same token names):
  --bg-base:           #FFFFFF
  --bg-surface:        #F4F4F5
  --bg-elevated:       #FFFFFF
  --bg-overlay:        #F4F4F5
  --border-default:    #E4E4E7
  ... (same pattern)
```

Tailwind config maps `colors.surface` → `var(--bg-surface)`, `colors.brand` → `var(--brand)`, etc., so class names like `bg-surface`, `text-secondary`, `border-subtle` work everywhere.

---

## 5. Motion Guidelines for Sprint 10

Every animated element must follow these exact parameters to ensure consistency:

| Element | Type | Duration | Easing |
|---|---|---|---|
| Page transition | fade + `y: 6→0` | 180ms | `easeOut` |
| Sidebar expand/collapse | `width: 64→240` | 220ms | `easeInOut` |
| Sidebar link hover bg | background opacity | 100ms | `linear` |
| Command palette open | scale `0.96→1` + fade | 180ms | spring `damping:25, stiffness:300` |
| Command palette close | fade only | 120ms | `easeIn` |
| Card hover | `y: 0→-2` + shadow | 150ms | `easeOut` |
| Stagger list children | `y: 8→0` + fade | 160ms each, 40ms stagger | `easeOut` |
| Skeleton pulse | opacity loop | 1.5s | `easeInOut` |
| Theme toggle icon | rotate 90° + scale | 200ms | spring |

Hard rules:
- No animation exceeds 300ms
- Animations triggered by user interaction (`hover`, `click`) must respond in ≤100ms
- The `reduced-motion` media query must disable translate/scale animations (fades only)

---

## 6. RBAC Permission Matrix

Defined in `shared/lib/rbac.ts`. Every sidebar item, route, and action is gated by this single object.

```
SUPER_ADMIN:    dashboard, clubs, seasons, teams, players, staff, matches,
                trainings, medical, finance, settings

CLUB_ADMIN:     dashboard, seasons, teams, players, staff, matches,
                trainings, medical, finance, settings

COACH:          dashboard, teams, players, matches, trainings, medical (read), settings

MEDICAL_STAFF:  dashboard, players (read), medical, settings
```

`canAccess(role, route)` → boolean — used in middleware, sidebar nav, and section layouts.

Note: `clubs` is only visible to `SUPER_ADMIN` because it is platform-level club management, not within-club navigation.

---

## 7. Dependencies

### `apps/web/package.json`

**Core framework**
```
next@16
react@19
react-dom@19
typescript
```

**Styling**
```
tailwindcss@4
@tailwindcss/postcss
postcss
```

**UI primitives**
```
shadcn/ui          (installed via CLI, not npm directly)
class-variance-authority
clsx
tailwind-merge
lucide-react
```

**Theming**
```
next-themes
```

**Fonts**
```
@fontsource/inter
@fontsource/vazirmatn
```
(Or load via `next/font/google` — preferred for automatic optimization)

**Animation**
```
framer-motion
```

**State**
```
zustand
```

**Data fetching**
```
@tanstack/react-query
@tanstack/react-query-devtools
axios
```

**Forms & validation**
```
react-hook-form
@hookform/resolvers
zod
```

**Dev dependencies**
```
@types/react
@types/react-dom
@types/node
eslint
eslint-config-next
prettier
prettier-plugin-tailwindcss
```

### `packages/ui/package.json`

```
react (peer)
tailwindcss (peer)
class-variance-authority
clsx
tailwind-merge
lucide-react
```

### `packages/types/package.json`

```
typescript (dev)
```

No runtime dependencies — pure TypeScript types only.

---

## 8. Environment Variables

```env
# apps/web/.env.local

NEXT_PUBLIC_API_URL=http://localhost:3001   # dev (backend NestJS port)
NEXT_PUBLIC_APP_NAME="Football Club Manager"
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Production:
```env
NEXT_PUBLIC_API_URL=https://api.ariyanmansoob.ir
NEXT_PUBLIC_APP_URL=https://ariyanmansoob.ir
```

---

## 9. Step-by-Step Execution Order

This is the exact sequence to follow. Do not skip steps or reorder.

---

### Phase A — Turborepo Wiring (Day 1, ~2 hours)

**Step 1** — Create workspace packages

```bash
# From monorepo root
mkdir -p packages/types/src
mkdir -p packages/ui/src/components
```

**Step 2** — Initialize `packages/types`

```bash
cd packages/types
# Create package.json (see content below)
# Create src/index.ts
```

**Step 3** — Initialize `packages/ui`

```bash
cd packages/ui
# Create package.json
# Create tailwind.preset.ts
# Create src/index.ts
```

**Step 4** — Create `apps/web`

```bash
cd apps
pnpm create next-app@latest web \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --no-import-alias
```

**Step 5** — Update root `turbo.json` to include `web` in the pipeline build/dev/lint tasks.

**Step 6** — Update root `pnpm-workspace.yaml` to confirm `apps/*` and `packages/*` are included.

---

### Phase B — Core Configuration (Day 1, ~3 hours)

**Step 7** — Configure path aliases

In `apps/web/tsconfig.json`, add:
```json
"paths": {
  "@/*": ["./src/*"],
  "@fcm/types": ["../../packages/types/src"],
  "@fcm/ui": ["../../packages/ui/src"]
}
```

**Step 8** — Install all `apps/web` dependencies

```bash
cd apps/web
pnpm add framer-motion zustand @tanstack/react-query @tanstack/react-query-devtools axios react-hook-form @hookform/resolvers zod next-themes lucide-react class-variance-authority clsx tailwind-merge
pnpm add -D @types/node prettier prettier-plugin-tailwindcss
```

**Step 9** — Initialize shadcn/ui

```bash
cd apps/web
pnpm dlx shadcn@latest init
```

Choose: TypeScript, default style (New York), CSS variables, `src/` directory.

**Step 10** — Add required shadcn components

```bash
pnpm dlx shadcn@latest add button input label dropdown-menu dialog badge avatar separator tooltip skeleton sonner
```

**Step 11** — Install fonts

```bash
# Vazirmatn and Inter via next/font/google (zero bundle cost, automatic optimization)
# No separate package needed — configured directly in root layout
```

**Step 12** — Configure Tailwind v4

Update `tailwind.config.ts` to:
- Import the shared `tailwind.preset.ts` from `packages/ui`
- Map CSS variable design tokens to Tailwind color/spacing utilities

**Step 13** — Create `src/styles/tokens.css` with full CSS variable design system (dark + light values).

**Step 14** — Update `src/app/globals.css` to import tokens, Tailwind layers, and define font-face fallbacks.

---

### Phase C — Design System & Shared Components (Day 2, ~5 hours)

**Step 15** — Create `shared/lib/utils.ts` (`cn()`, date formatters, currency formatters).

**Step 16** — Create `shared/lib/api-client.ts` (Axios instance, request interceptor, 401 response interceptor).

**Step 17** — Create `shared/lib/query-client.ts` (configured `QueryClient`).

**Step 18** — Create `shared/lib/rbac.ts` (permission matrix, `canAccess()`, `usePermission()` hook).

**Step 19** — Create all Zustand stores:
- `stores/auth.store.ts`
- `stores/ui.store.ts`
- `stores/theme.store.ts`

**Step 20** — Create motion primitives:
- `shared/components/motion/PageTransition.tsx`
- `shared/components/motion/FadeIn.tsx`
- `shared/components/motion/StaggerList.tsx`

**Step 21** — Create feedback components:
- `shared/components/feedback/SkeletonCard.tsx`
- `shared/components/feedback/LoadingState.tsx`
- `shared/components/feedback/PageError.tsx`

**Step 22** — Create data-display components:
- `shared/components/data-display/StatCard.tsx`
- `shared/components/data-display/EmptyState.tsx`
- `shared/components/data-display/DataTable.tsx` (basic — sortable columns, pagination stub)

**Step 23** — Create navigation component:
- `shared/components/navigation/PageHeader.tsx`

---

### Phase D — Authentication (Day 2–3, ~4 hours)

**Step 24** — Create `packages/types/src/auth.types.ts`

Types: `LoginRequestDto`, `AuthUser`, `JwtPayload`, `Role` enum.

**Step 25** — Create `features/auth/schemas/login.schema.ts`

Zod schema: email (valid format), password (min 6 chars), localized error messages in Persian.

**Step 26** — Create `features/auth/api/auth.api.ts`

`loginApi(dto: LoginRequestDto)` calls `POST /auth/login` via `apiClient`, stores returned JWT in `auth.store`.

**Step 27** — Create `features/auth/hooks/useLogin.ts`

TanStack Mutation wrapping `loginApi`, on success → writes to `auth.store` → `router.push('/dashboard')`.

**Step 28** — Create `features/auth/hooks/useSession.ts`

Reads `auth.store`. On mount, if token exists in store → validate (call `GET /auth/me` or decode JWT) → restore session. If not found → no-op (middleware handles redirect).

**Step 29** — Create `features/auth/components/RoleGate.tsx`

```tsx
<RoleGate allow={[Role.SUPER_ADMIN, Role.CLUB_ADMIN]}>
  <SensitiveContent />
</RoleGate>
```

Renders `null` (or a fallback) if current role not in `allow` list.

**Step 30** — Create `features/auth/components/LoginForm.tsx`

React Hook Form + Zod resolver, styled with design tokens, error states with red border + message, submit button with loading spinner, Framer Motion shake animation on error.

**Step 31** — Create `app/(public)/login/page.tsx`

Compose `LoginForm` inside a centered layout with FCM logo + tagline.

---

### Phase E — Dashboard Shell (Day 3–4, ~6 hours)

**Step 32** — Create `Sidebar` components

`Sidebar.tsx`: Framer Motion `animate={{ width: collapsed ? 64 : 240 }}`. Contains logo slot (icon-only when collapsed), nav groups, collapse toggle at bottom.

`SidebarGroup.tsx`: section label (hidden when collapsed) + children.

`SidebarLink.tsx`: icon + label (hidden when collapsed), active state (brand-colored left border + brand-subtle background), hover state.

`SidebarCollapseButton.tsx`: chevron icon with `rotate: collapsed ? 180 : 0` motion.

All nav items run through `canAccess(role, route)` before rendering.

**Step 33** — Create `Topbar` components

`Topbar.tsx`: sticky, glassmorphism-on-scroll (add `backdrop-blur` class on scroll event via `useScroll` or intersection observer), left slot (breadcrumbs), right slot (command palette button, theme toggle, user menu).

`Breadcrumbs.tsx`: reads `usePathname()`, splits path into segments, maps to human-readable Persian labels.

`ThemeToggle.tsx`: `next-themes` toggle. Sun → Moon icon, animated rotate + scale via Framer Motion.

`UserMenu.tsx`: avatar with initials fallback, dropdown: role badge, profile link stub, divider, logout.

`NotificationBell.tsx`: bell icon + numeric badge div (no data in Sprint 10, visual placeholder only).

**Step 34** — Create `CommandPalette` components

`CommandPalette.tsx`: fixed overlay with `backdrop-blur-xl`, Framer Motion spring `scale: 0.96→1`, search input (auto-focused on open), results list. In Sprint 10: static navigation items only (jump to any sidebar route). Ctrl+K binding via `useKeyboardShortcut`.

`CommandPaletteItem.tsx`: icon + label + keyboard hint (right side), hover state.

`useCommandPalette.ts`: manages open/close, registers keyboard shortcut, exposes `items[]` (static nav list in Sprint 10).

**Step 35** — Create `app/(dashboard)/layout.tsx`

Compose: `<Sidebar>` + `<div className="flex-1"><Topbar /><CommandPalette /><main>{children}</main></div>`. Apply `PageTransition` to `{children}`.

**Step 36** — Create stub pages for all dashboard routes

Each stub: `PageHeader` with route title + "Coming in Sprint X" description + `SkeletonCard` grid.

---

### Phase F — Root Layout & Providers (Day 4, ~2 hours)

**Step 37** — Create `app/layout.tsx`

Mount: Inter + Vazirmatn via `next/font/google`. `<html lang="fa" dir="rtl">`. Wrap with: `ThemeProvider` (next-themes, `defaultTheme="dark"`), `QueryClientProvider`, `Toaster` (sonner).

**Step 38** — Create `app/(public)/layout.tsx`

Minimal: just `{children}` in a centered container. No sidebar.

**Step 39** — Create `middleware.ts`

```
Protect: /dashboard/*, /clubs/*, /seasons/*, /teams/*, ...
Read JWT from cookie (or check auth store via cookie echo)
Unauthenticated → redirect /login
Already logged in at /login → redirect /dashboard
```

**Step 40** — Create `app/error.tsx` and `app/not-found.tsx`

Branded error pages — FCM logo, human copy, back-to-dashboard link.

---

### Phase G — Verification & Polish (Day 5, ~3 hours)

**Step 41** — End-to-end auth test

Login → token stored → protected route accessible → refresh → token still works → logout → redirect → middleware blocks re-entry.

**Step 42** — RBAC smoke test

Login as each role → verify sidebar shows only permitted items → verify `RoleGate` blocks restricted content → verify middleware redirects unauthorized role from protected sections.

**Step 43** — Motion quality pass

Walk through every animated element from the Motion Guidelines table. Verify duration, easing, and `reduced-motion` behavior.

**Step 44** — Dark/light mode test

Toggle in both directions — verify zero hardcoded colors appear (all values via CSS variables), verify charts (none yet in Sprint 10, but skeleton components) respect the mode.

**Step 45** — RTL layout verification

Verify sidebar renders on the right (for RTL). Verify breadcrumbs flow right-to-left. Verify form inputs align correctly. Verify command palette text is RTL.

**Step 46** — Performance check

`pnpm build` and check for warnings. Verify no client components accidentally import heavy server-side-only code. Verify `@tanstack/react-query-devtools` is dev-only (conditional import).

---

## 10. Commands Reference

```bash
# Run from monorepo root

# Install all workspaces
pnpm install

# Dev — run backend + frontend together
pnpm turbo dev

# Dev — frontend only
pnpm --filter web dev

# Build frontend
pnpm --filter web build

# Lint
pnpm --filter web lint

# Type check
pnpm --filter web tsc --noEmit

# Add a shadcn component
cd apps/web && pnpm dlx shadcn@latest add [component-name]

# Add a package to apps/web
pnpm --filter web add [package-name]

# Add a package to packages/ui
pnpm --filter @fcm/ui add [package-name]
```

---

## 11. Sprint 10 Definition of Done

Sprint 10 is complete when all of the following pass:

- [ ] `pnpm turbo build` completes with zero TypeScript errors
- [ ] Login flow works end-to-end against real backend (`POST /auth/login`)
- [ ] JWT is stored in-memory (auth store), not localStorage
- [ ] 401 response automatically triggers logout + redirect to `/login`
- [ ] Middleware blocks unauthenticated access to all `(dashboard)/*` routes
- [ ] All four roles produce different sidebar navigation (verified manually)
- [ ] `RoleGate` blocks restricted UI for incorrect roles
- [ ] Sidebar collapses/expands with smooth Framer Motion animation
- [ ] Command palette opens with Ctrl+K, closes with Escape, navigates with keyboard
- [ ] Theme toggle switches dark ↔ light with no flash on reload (`next-themes`)
- [ ] RTL layout is correct — sidebar on right, text flows right-to-left
- [ ] All animations respect `prefers-reduced-motion`
- [ ] No animation exceeds 300ms
- [ ] All stub pages render without console errors
- [ ] `pnpm --filter web lint` passes with zero errors
- [ ] Lighthouse Performance ≥ 85 on `/login` page (Chrome DevTools, desktop)

---

## 12. What Sprint 10 Does NOT Include

These are intentionally deferred:

- Real dashboard data/widgets → Sprint 12
- Player/Club/Staff CRUD → Sprint 13
- Formation Builder → Sprint 14
- Medical module UI → Sprint 15
- Landing page hero with full design → Sprint 16
- Token refresh (silent re-auth) → Sprint 11 polish
- Notification system → Sprint 16
- Mobile responsive sidebar drawer → Sprint 16

---

## Appendix — Sidebar Navigation Map

```
─────────────────────────────
 [FCM Logo / Icon]
─────────────────────────────
 OVERVIEW
  ◉ Dashboard          /dashboard

 MANAGEMENT
  ○ Clubs              /clubs           (SUPER_ADMIN only)
  ○ Seasons            /seasons
  ○ Teams              /teams
  ○ Players            /players
  ○ Staff              /staff

 FOOTBALL
  ○ Matches            /matches
  ○ Trainings          /trainings

 CARE
  ○ Medical            /medical

 FINANCE
  ○ Finance            /finance

 SYSTEM
  ○ Settings           /settings
─────────────────────────────
 [Collapse Button]
─────────────────────────────
```
