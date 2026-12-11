# Development Plan — Drift Planner Web (Next.js)

> **Source PRD:** [prd_frontend_next_js.md](./prd_frontend_next_js.md)  
> **Stack:** Next.js 16.5 (App Router) · React 19 · TypeScript · Tailwind CSS 4  
> **Backend API:** `NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/v1`  
> **Timezone:** `Asia/Jakarta` (`WIB`, `UTC+7`)

---

## Progress Overview

| Phase | Scope | Status |
| --- | --- | --- |
| Phase 0 | Environment & API Contract Alignment | Done |
| Phase 1 | Core Types, API Client & Date Utilities | Not Started |
| Phase 2 | Shared App Shell & UI Primitives | Not Started |
| Phase 3 | `/` — Today Plan | Not Started |
| Phase 4 | `/tasks` — All Tasks (Catalog, Filter & Sort) | Not Started |
| Phase 5 | `/jira` — Task Board (Drag-and-Drop) | Not Started |
| Phase 6 | `/reports` — Reports & Analytics | Not Started |
| Phase 7 | Verification, QA & Polish | Not Started |

---

## Pre-Development Notes & Decisions

- **Directory Convention:** The repository uses root `app/` with `@/* -> ./*` in `../tsconfig.json` (instead of `src/app/`). Place shared modules in root `types/`, `lib/`, and `components/`.
- **Timezone Safety:** Avoid UTC `toISOString().slice(0, 10)` for "Today"; use `Asia/Jakarta` (`UTC+7`) date helpers so dates do not drift between `00:00` and `06:59 WIB`.
- **Next.js 16 Compliance:** Reference `../node_modules/next/dist/docs/` for Next.js 16 App Router conventions before implementing pages/layouts.

---

## Phase 0 — Environment & API Contract Alignment

- [x] Confirm exact endpoint URLs, query params, and request/response schemas from `drift-planner-api` (`../../drift-planner-api/PRD-backend-go-postgres.md`):
  - [x] Daily plan: `GET /api/v1/plan/daily?date=YYYY-MM-DD`, `POST /api/v1/plan/daily/tasks`, `POST /api/v1/plan/daily/randomize` (`count`, `category`, `is_reroll`), `PATCH /api/v1/executions/{id}/status` (`status`, `notes`)
  - [x] Tasks CRUD: `GET /api/v1/tasks` (`type`, `category`, `status`, `is_randomizable`, `is_active`, `q`, `sort_by`, `order`), `POST /api/v1/tasks`, `GET /api/v1/tasks/{id}`, `PATCH /api/v1/tasks/{id}`, `DELETE /api/v1/tasks/{id}`
  - [x] Board: `GET /api/v1/board?anchor_date=YYYY-MM-DD`, `PATCH /api/v1/board/move` (`target_column`: `open_task` | `today` | `tomorrow` | `in_two_days` | `next_week`)
  - [x] Reports: `GET /api/v1/reports/summary?granularity=daily|weekly|monthly|quarterly&anchor_date=YYYY-MM-DD`, `GET /api/v1/reports/trend?granularity=weekly|monthly|quarterly&anchor_date=YYYY-MM-DD`
- [x] Create `.env.example` and `.env.local` with `NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/v1`
- [x] Decide on optional UI packages (`lucide-react` installed; native HTML5 DnD for `/jira`; custom SVG/Tailwind charts for `/reports`)

---

## Phase 1 — Core Types, API Client & Date Utilities

- [ ] Create `types/planner.ts`:
  - [ ] Enums/unions: `TaskType` (`daily`, `weekly`, `monthly`, `quarterly`, `one_time`), `TaskCategory` (`Health`, `Learning`, `Works`, `Home`, `Games`), `TaskStatus` (`open`, `pending`, `done`, `dropped`), `PlanSource` (`planned`, `randomized`, `manual`), `BoardColumnKey` (`open_task`, `today`, `tomorrow`, `in_two_days`, `next_week`), `ReportGranularity` (`daily`, `weekly`, `monthly`, `quarterly`)
  - [ ] Interfaces/DTOs for Task, DailyPlan, DailyPlanItem, WeeklySummary, BoardResponse, ReportSummary, ReportTrend
- [ ] Create `lib/date.ts`:
  - [ ] `getTodayWIB()`, `shiftDateWIB(dateStr, days)`, `formatDisplayDateWIB(dateStr)`
  - [ ] Period helpers for Daily / Weekly / Monthly / Quarterly `anchor_date` navigation
- [ ] Create `lib/api.ts`:
  - [ ] Base `fetch` wrapper using `process.env.NEXT_PUBLIC_API_BASE_URL` with typed error handling
  - [ ] Endpoint functions for Today Plan, Tasks, Board, and Reports

---

## Phase 2 — Shared App Shell & UI Primitives

- [ ] Update `app/layout.tsx` and `app/globals.css`:
  - [ ] Persistent top Navbar with active-state links to `/` (Today Plan), `/jira` (Task Board), `/tasks` (All Tasks), `/reports` (Reports)
  - [ ] App metadata and responsive container layout
- [ ] Create reusable UI components in `components/`:
  - [ ] `Badges.tsx` — `StatusBadge`, `CategoryBadge`, `TypeBadge`, `SourceBadge`
  - [ ] `Feedback.tsx` — `LoadingState`, `EmptyState`, `ErrorBanner`, Toast/Notification provider
  - [ ] `ConfirmDialog.tsx` — Reusable confirmation modal for destructive actions

---

## Phase 3 — `/` Today Plan (`app/page.tsx`)

- [ ] **Date Header:**
  - [ ] Previous day `<` navigation, active date (`YYYY-MM-DD` / WIB format), `Today` button, and `done / total` progress indicator
- [ ] **No Plan State (`has_plan: false`):**
  - [ ] Empty state with **Randomize Tasks** form (`count` input + optional `category` selector)
  - [ ] Handle cooldown-exhausted response with informative message and link to `/tasks`
  - [ ] **Add Manual Task** modal/action
- [ ] **Active Plan State (`has_plan: true`):**
  - [ ] Daily task list with inline status control (`open`, `pending`, `done`, `dropped`)
  - [ ] Display `category` badge, `source` badge, and `notes`
  - [ ] **Reroll** button (display remaining reroll quota for randomized items)
  - [ ] **+ Add Task** button
- [ ] **Weekly Side Panel:**
  - [ ] Display active `weekly` tasks for the current week with status/progress and quick links to `/jira` and `/tasks`
- [ ] Verify loading, empty, and error states

---

## Phase 4 — `/tasks` All Tasks (`app/tasks/page.tsx`)

- [ ] **Filter Bar:**
  - [ ] `type` (`all` | `daily` | `weekly` | `monthly` | `quarterly` | `one_time`)
  - [ ] `category` (`all` | `Health` | `Learning` | `Works` | `Home` | `Games`)
  - [ ] `status` (`all` | `open` | `pending` | `done` | `dropped`)
  - [ ] `is_randomizable` (`all` | `true` | `false`)
  - [ ] Debounced title search (`q`)
- [ ] **Sorting Controls:**
  - [ ] Sort field (`created_at`, `weight`, `scheduled_date`, `due_date`, `title`) and direction (`asc` | `desc`)
- [ ] **CRUD & Quick Actions:**
  - [ ] Create / Edit Task modal or drawer (`title`, `description`, `type`, `category`, `status`, `scheduled_date`, `due_date`, `is_recurring`, `weight` 1–10, `cooldown_days`, `is_randomizable`)
  - [ ] Quick inline status switcher (`open`, `pending`, `done`, `dropped`)
  - [ ] Archive / Delete action with confirmation
- [ ] Verify loading, empty, and error states

---

## Phase 5 — `/jira` Task Board (`app/jira/page.tsx`)

- [ ] **5-Column Board Layout:**
  - [ ] `Open Task` (`open_task`), `Task Hari Ini` (`today`), `Task Besok` (`tomorrow`), `Task 2 Hari Lagi` (`in_two_days`), `Task Minggu Depan` (`next_week`)
  - [ ] Responsive horizontal scrolling on smaller screens
- [ ] **Task Card:**
  - [ ] Display `title`, `category` badge, `type` badge, and `status` badge
- [ ] **Drag & Drop + Optimistic UI:**
  - [ ] Drag card across columns and immediately update UI state
  - [ ] Sync with `PATCH /api/v1/board/move`; on failure, revert card position and show error notification
- [ ] **Quick Add:**
  - [ ] `+ Quick Task` button on each column to create a task directly in that column
- [ ] Verify loading, empty, and error states

---

## Phase 6 — `/reports` Reports (`app/reports/page.tsx`)

- [ ] **Granularity & Period Controls:**
  - [ ] Selector/tabs for `Daily`, `Weekly`, `Monthly`, `Quarterly`
  - [ ] Previous / Next period navigation and `anchor_date` picker
- [ ] **Metric Cards:**
  - [ ] `Completion Rate (%)`, `Total Tasks`, `Done`, `Pending`, `Open`, `Dropped`
  - [ ] Source comparison (`planned` vs `randomized` vs `manual`)
- [ ] **Charts & Breakdown:**
  - [ ] Trend chart (`GET /api/v1/reports/trend`) adapting to granularity (`weekly` -> daily, `monthly` -> weekly, `quarterly` -> monthly)
  - [ ] Category breakdown table/bars (`Health`, `Learning`, `Works`, `Home`, `Games`)
- [ ] Verify loading, empty, and error states

---

## Phase 7 — Verification, QA & Polish

- [ ] Run `npm run lint` and fix any lint warnings/errors
- [ ] Run `npm run build` and verify clean production build
- [ ] End-to-end manual check against running `drift-planner-api`:
  - [ ] `/` Today Plan: empty plan, randomize, cooldown error, reroll quota, status updates, weekly panel
  - [ ] `/tasks` All Tasks: all filters, search, sorting, create/edit/delete
  - [ ] `/jira` Task Board: drag-and-drop move, API failure rollback, quick task
  - [ ] `/reports` Reports: all 4 granularities, `anchor_date` navigation, trend & category breakdown
