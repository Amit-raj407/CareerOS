# CareerOS — Agent Build Specification

> **What this file is:** A complete, self-contained specification for building CareerOS from scratch. An AI coding agent should be able to read this file once and produce a fully functional application without asking clarifying questions. Every architectural decision, naming convention, data model field, and UI behavior is specified here. Do not deviate from what is written.

---

## 1. What You Are Building

**CareerOS** is a client-side single-page application for developers to track their job search pipeline. Think of it as a personal CRM for job applications — one place to manage companies, roles, pipeline stages, interviews, contacts, and notes.

There is no backend. No authentication. No external API calls. All data persists in `localStorage`. The app must work entirely offline after the initial load.

The application has four views over a single shared dataset:

1. **Kanban Board** — drag-and-drop cards across pipeline stage columns. This is the default/home view.
2. **Analytics Dashboard** — KPI summary cards and three charts derived from store data.
3. **Spreadsheet Table** — sortable, filterable tabular list of all applications.
4. **Interview Calendar** — monthly calendar grid with interview events.

A **Job Detail Sheet** (slide-out panel from the right edge) is globally mounted in the app shell and is accessible from all four views. It shows the full detail of a selected job application.

---

## 2. Tech Stack

Use exactly these libraries. Do not substitute alternatives.

```
React              19        UI runtime
Vite               8         Build tool (npx create vite@latest)
TypeScript         latest    Language — strict mode on
React Router       7         Client-side routing (createBrowserRouter API)
Redux Toolkit      2         State management (createSlice)
react-redux        9         React bindings
react-hook-form    7         Form state
Zod                4         Schema validation (zodResolver)
Tailwind CSS       4         Styling (install as Vite plugin, NOT PostCSS)
shadcn/ui                    Component primitives (init after Tailwind)
@dnd-kit/core      6         Drag-and-drop core
@dnd-kit/sortable  10        Drag-and-drop sortable utilities
Recharts           3         Chart components
lucide-react       latest    Icons
clsx + tailwind-merge        Class merging utility
@fontsource-variable/geist   Variable font
```

### Vite setup commands

```bash
npm create vite@latest careeros -- --template react-ts
cd careeros
npm install
```

### Tailwind CSS v4 — install as a Vite plugin

```bash
npm install tailwindcss @tailwindcss/vite
```

In `vite.config.ts`:
```ts
import tailwindcss from '@tailwindcss/vite'
// add tailwindcss() to plugins array
```

In `src/index.css`, use `@import "tailwindcss"` — not the legacy `@tailwind` directives.

### shadcn/ui init

```bash
npx shadcn@latest init
```

When prompted: style = `new-york`, base color = `slate`, CSS variables = yes.

Install these components:
```bash
npx shadcn@latest add button card dialog dropdown-menu input sheet
```

### Path alias

Configure `@/` → `src/` in `vite.config.ts`:
```ts
resolve: { alias: { '@': path.resolve(__dirname, './src') } }
```

Also add to `tsconfig.app.json`:
```json
"paths": { "@/*": ["./src/*"] }
```

---

## 3. Data Model

All TypeScript interfaces go in `src/types/index.ts`. Do not declare types inside component files.

```typescript
export interface Task {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: string;
}

export interface Contact {
  id: string;
  name: string;
  role?: string;
  email?: string;
  phone?: string;
  notes?: string;
}

export interface Interview {
  id: string;
  title: string;
  date: string;        // Full ISO datetime string — NOT date-only
  type: "phone" | "video" | "onsite" | "take-home" | "other";
  completed: boolean;
  notes?: string;
}

export type LocationType = "remote" | "hybrid" | "onsite";

export type ApplicationStatus = "active" | "offered" | "rejected" | "ghosted" | "withdrawn";

export interface JobApplication {
  id: string;           // Generated as "job_<Date.now()>"
  companyName: string;
  role: string;
  salaryRange?: string;
  location?: string;
  locationType: LocationType;
  jobUrl?: string;
  appliedDate: string;  // ISO date string "YYYY-MM-DD"
  phase: string;        // Must match a Phase.id value
  status: ApplicationStatus;
  tags: string[];
  notes?: string;
  tasks: Task[];
  contacts: Contact[];
  interviews: Interview[];
}

export interface Phase {
  id: string;
  title: string;
  color: string;        // Tailwind color name — see Phase Definitions below
}

export interface JobsState {
  applications: JobApplication[];
  phases: Phase[];
  activeApplicationId: string | null;
  searchQuery: string;
  filters: {
    locationType: string;
    tag: string;
    status: string;
  };
  theme: "light" | "dark";
}
```

### Critical concept: `phase` vs `status`

These are different things. Never conflate them.

- **`phase`** = the Kanban column the job is currently in. It describes *where in the process* the application is.
- **`status`** = the outcome label. It describes the *result* of the application.

A job can be in the `"interview"` phase with an `"active"` status (still in progress), or in the `"offer"` phase with an `"offered"` status (received an offer). When a card is dragged to the `"offer"` column, `status` auto-updates to `"offered"`. When dragged to `"rejected"`, status becomes `"rejected"`. All other columns set status to `"active"`.

---

## 4. Redux Store

### File: `src/store/index.ts`

```typescript
import { configureStore } from "@reduxjs/toolkit";
import jobsReducer from "./jobsSlice";

export const store = configureStore({
  reducer: { jobs: jobsReducer },
});

// Persist full jobs state to localStorage on every dispatch
store.subscribe(() => {
  try {
    localStorage.setItem(
      "career_os_jobs_state",
      JSON.stringify(store.getState().jobs)
    );
  } catch (e) {
    console.error("Could not save state:", e);
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

### File: `src/store/jobsSlice.ts`

Use `createSlice` from Redux Toolkit. Immer is included — write mutating reducer code directly.

#### Phase definitions (hardcoded defaults)

```typescript
const defaultPhases: Phase[] = [
  { id: "wishlist",  title: "Wishlist",      color: "blue"    },
  { id: "applied",   title: "Applied",       color: "amber"   },
  { id: "phone",     title: "Phone Screen",  color: "purple"  },
  { id: "interview", title: "Interviewing",  color: "indigo"  },
  { id: "offer",     title: "Offers",        color: "emerald" },
  { id: "rejected",  title: "Archived",      color: "rose"    },
];
```

#### Mock data

Seed 5 realistic job applications covering all 6 phases and varied statuses. Include:
- At least one application with tasks (some complete, some not), contacts, and past/future interviews
- Companies: Stripe, Google, Vercel, Airbnb, Netflix
- Use `new Date(Date.now() - 1000 * 60 * 60 * 24 * N).toISOString()` for relative dates

#### `loadInitialState()` function

Called once at module load. Reads `"career_os_jobs_state"` from localStorage. On success, merges with safe defaults for any missing keys. On any error, returns the mock data state. This prevents the app from crashing on corrupt or stale localStorage.

#### Reducers to implement

| Reducer | Payload type | Behavior |
|---|---|---|
| `addApplication` | `Omit<JobApplication, 'id' \| 'tasks' \| 'contacts' \| 'interviews'>` | Prepend to applications with generated id; tasks/contacts/interviews start as `[]` |
| `updateApplication` | `Partial<JobApplication> & { id: string }` | Shallow merge onto matching application |
| `deleteApplication` | `string` (id) | Remove from array; if it matches `activeApplicationId`, set that to `null` |
| `moveApplication` | `{ applicationId: string; destinationPhase: string }` | Update `phase`; auto-set `status`: `"offer"` → `"offered"`, `"rejected"` → `"rejected"`, else `"active"` |
| `addTask` | `{ applicationId: string; title: string }` | Push new task with `id: "task_<Date.now()>"`, `completed: false` |
| `toggleTask` | `{ applicationId: string; taskId: string }` | Flip `completed` boolean |
| `deleteTask` | `{ applicationId: string; taskId: string }` | Filter out matching task |
| `addContact` | `{ applicationId: string; contact: Omit<Contact, 'id'> }` | Push with generated id |
| `updateContact` | `{ applicationId: string; contact: Contact }` | Replace by id |
| `deleteContact` | `{ applicationId: string; contactId: string }` | Filter out |
| `addInterview` | `{ applicationId: string; interview: Omit<Interview, 'id'> }` | Push with generated id |
| `updateInterview` | `{ applicationId: string; interview: Interview }` | Replace by id |
| `deleteInterview` | `{ applicationId: string; interviewId: string }` | Filter out |
| `setActiveApplicationId` | `string \| null` | Set directly |
| `setSearchQuery` | `string` | Set directly |
| `setFilters` | `Partial<JobsState['filters']>` | Shallow merge into existing filters |
| `toggleTheme` | — | Flip `"light"` ↔ `"dark"` |
| `resetToMockData` | — | Replace applications with mock data; clear `activeApplicationId` |
| `clearAllData` | — | Set applications to `[]`; clear `activeApplicationId` |

Export all action creators from the slice destructure.

### File: `src/hooks/store.ts`

```typescript
import { useDispatch, useSelector } from "react-redux";
import type { TypedUseSelectorHook } from "react-redux";
import type { RootState, AppDispatch } from "../store";

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
```

All components must import these from `@/hooks/store`. Never import directly from `react-redux`.

---

## 5. Routing

### File: `src/app/router/index.tsx`

```typescript
import { createBrowserRouter, Navigate } from "react-router-dom";
// imports...

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <Navigate to="/board" replace /> },
      { path: "board",     element: <KanbanBoard /> },
      { path: "dashboard", element: <AnalyticsDashboard /> },
      { path: "table",     element: <JobsTable /> },
      { path: "calendar",  element: <JobsCalendar /> },
      { path: "*",         element: <Navigate to="/board" replace /> },
    ],
  },
]);
```

### File: `src/main.tsx`

```typescript
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store";
import { router } from "./app/router";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <RouterProvider router={router} />
  </Provider>
);
```

---

## 6. Utility

### File: `src/lib/utils.ts`

```typescript
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

Use `cn()` everywhere conditional Tailwind classes are needed.

---

## 7. Layout Shell

### File: `src/components/layout/MainLayout.tsx`

The permanent shell. Layout: fixed-height full-screen flex row. Left sidebar is fixed width. Right area is a flex column: header on top, scrollable `<main>` below.

```tsx
<div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
  <Sidebar />
  <div className="flex flex-col flex-1 h-full overflow-hidden">
    <Header />
    <main className="flex-1 overflow-y-auto p-6 md:p-8">
      <Outlet />
    </main>
  </div>
  <JobDetailSheet />
</div>
```

`JobDetailSheet` is always mounted here — it controls its own open/close state based on Redux.

### File: `src/components/layout/Sidebar.tsx`

- Width: `w-64`, dark background (`bg-slate-900`), full height
- Brand mark at top: gradient icon + "Career OS" title + "Developer Edition" subtitle
- Navigation section: label "Trackers" + four `<NavLink>` items
- Nav items: `{ to, label, icon }` — Board (LayoutGrid), Analytics (BarChart3), Spreadsheet (Table), Calendar (Calendar) — all from `lucide-react`
- Active state: gradient background (`from-violet-600 to-indigo-600`), white text
- Inactive state: `hover:bg-slate-800/60`, muted text
- Decorative card at the bottom with a motivational message and pulsing green status dot

`NavLink` from react-router-dom accepts a render prop child `({ isActive }) => ...` — use this for icon and text styling.

### File: `src/components/layout/Header.tsx`

Left side — title + stats:
- Page title derived from `useLocation().pathname` (e.g., `/board` → "Job Application Board")
- Stats row (hidden below `lg`): Total, Active, Interviews (upcoming only, `!i.completed`), Offers — all derived from `useAppSelector`

Right side — controls:
- **Search input:** `onChange` dispatches `setSearchQuery`. Placeholder: "Search company or role..."
- **Location filter:** `<select>` dispatches `setFilters({ locationType })`. Options: All / Remote / Hybrid / Onsite
- **Status filter:** `<select>` dispatches `setFilters({ status })`. Options: All / Active Only / Offered / Rejected / Ghosted / Withdrawn
- **Theme toggle:** button, dispatches `toggleTheme`. Icon: `Sun` when dark, `Moon` when light
- **Reset button:** `RefreshCw` icon, `confirm()` before dispatching `resetToMockData`
- **Clear button:** `Trash2` icon, `confirm()` before dispatching `clearAllData`
- **Add Job button:** gradient button, opens a `<Dialog>` containing `<JobForm onClose={...} />`

Theme sync effect:
```typescript
useEffect(() => {
  document.documentElement.classList.toggle("dark", theme === "dark");
}, [theme]);
```

---

## 8. Feature: Kanban Board

### `src/features/kanban/KanbanBoard.tsx`

Wrap all content in `<DndContext>` from `@dnd-kit/core`.

**Sensors:**
```typescript
const sensors = useSensors(
  useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
);
```

**Filtering:** Derive `filteredJobs` from `applications` using `searchQuery` and `filters` from the store. A job matches if:
- `companyName`, `role`, or any `tag` includes the search string (case-insensitive)
- `locationType` matches filter (or filter is `"all"`)
- `status` matches filter (or filter is `"all"`)

**Layout:** Horizontal flex row, `overflow-x-auto`, gap between columns.

**Drag events:**
- `onDragStart`: set local `activeId` state to `event.active.id`
- `onDragEnd`: clear `activeId`; if `over` exists and `over.id !== active.id`, dispatch `moveApplication({ applicationId: active.id, destinationPhase: over.id })`

**DragOverlay:** Render `<JobCard job={activeJob} isOverlay />` inside `<DragOverlay>`. The overlay card should have a slight rotation (`rotate-2`) and elevated shadow.

### `src/features/kanban/Column.tsx`

Props: `{ phase: Phase; jobs: JobApplication[] }`

Use `useDroppable({ id: phase.id })`. Attach `setNodeRef` to the column container.

**Visual:** When `isOver`, change border to indigo and add a subtle background tint.

**Column header:** Colored badge with phase dot, phase title, and job count. Color comes from the phase's `color` string. Map colors to Tailwind classes:

| color | bg | border | text | dot |
|---|---|---|---|---|
| blue | `bg-blue-50 dark:bg-blue-950/30` | `border-blue-200 dark:border-blue-900/50` | `text-blue-700 dark:text-blue-400` | `bg-blue-500` |
| amber | `bg-amber-50 dark:bg-amber-950/30` | `border-amber-200 dark:border-amber-900/50` | `text-amber-700 dark:text-amber-400` | `bg-amber-500` |
| purple | `bg-purple-50 dark:bg-purple-950/30` | `border-purple-200 dark:border-purple-900/50` | `text-purple-700 dark:text-purple-400` | `bg-purple-500` |
| indigo | `bg-indigo-50 dark:bg-indigo-950/30` | `border-indigo-200 dark:border-indigo-900/50` | `text-indigo-700 dark:text-indigo-400` | `bg-indigo-500` |
| emerald | `bg-emerald-50 dark:bg-emerald-950/30` | `border-emerald-200 dark:border-emerald-900/50` | `text-emerald-700 dark:text-emerald-400` | `bg-emerald-500` |
| rose | `bg-rose-50 dark:bg-rose-950/30` | `border-rose-200 dark:border-rose-900/50` | `text-rose-700 dark:text-rose-400` | `bg-rose-500` |

**Empty state:** Dashed border box with "Drag jobs here" text. Min height 140px.

**Cards list:** Scrollable, max height `calc(100vh - 14.5rem)`.

### `src/features/kanban/JobCard.tsx`

Props: `{ job: JobApplication; isOverlay?: boolean }`

Use `useDraggable({ id: job.id })`. Apply `CSS.Translate.toString(transform)` as inline style. Set `opacity: 0.3` when `isDragging` (the original card dims while the overlay is shown).

If `isOverlay` is true, render the card content in a wrapper `div` without drag bindings.

**Card content (top to bottom):**

1. **Header row:** Company initials avatar (2-letter, `toUpperCase()`), company name, role title, external link icon (visible on hover only)
   - Avatar: 40x40px, gradient background derived from company name hash, rounded-lg
   - Gradient derivation: hash the company name string to a stable index into a fixed array of 7 Tailwind gradient pairs (e.g., `"from-violet-500 to-purple-500"`)

2. **Salary + location row:** Salary shown as indigo badge; location with `MapPin` icon

3. **Tags row:** Show first 3 tags as rounded pills; if more, show `+N` count. Skip row if no tags.

4. **Task progress bar:** Only shown if `tasks.length > 0`. Shows "Tasks: X/Y" label and a `completedTasks/totalTasks` percentage bar.

5. **Footer row:** Applied date (as relative string: "Today", "Yesterday", "N days ago") + "Details →" button
   - "Details" click: `e.stopPropagation()` + dispatch `setActiveApplicationId(job.id)`

---

## 9. Feature: Job Detail Sheet

### `src/features/detail/JobDetailSheet.tsx`

Reads `activeApplicationId` from store. Finds the matching job from `applications`. If no match, render `null`.

Uses the shadcn `Sheet` component. `open={!!activeApplicationId}`. `onOpenChange`: when closed, dispatch `setActiveApplicationId(null)`.

**Two modes:** Normal view and Edit mode. When `isEditing` is true, replace the entire sheet content with `<JobForm job={job} onClose={() => setIsEditing(false)} />`.

**Normal view structure:**

*Header section (sticky top area):*
- Phase badge (indigo) + status badge (color-coded: emerald=offered, rose=rejected, blue=active)
- Role title (large, bold) + company name
- Edit button → sets `isEditing(true)`
- Delete button → `window.confirm()` → dispatch `deleteApplication` + `setActiveApplicationId(null)`
- Tab bar: Overview | Checklist | Interviews | Contacts

*Tab 1 — Overview:*
- Metadata grid (2-col): Applied Date, Location, Salary/Comp, Job Posting link
- Tags list (if any)
- Notes editor: Display mode shows `whitespace-pre-wrap` text. "Edit Notes" button switches to a textarea. Save dispatches `updateApplication({ id, notes })`. Cancel reverts.

*Tab 2 — Checklist:*
- Add task: inline form (input + submit button). Dispatches `addTask`.
- Task list: each task has a toggle checkbox (dispatches `toggleTask`) and a delete button (visible on hover, dispatches `deleteTask`). Completed tasks have `line-through` text.

*Tab 3 — Interviews:*
- "Schedule Interview Session" dashed button → expands inline form
- Form fields: title, datetime-local input, type select (video/phone/onsite/take-home/other), notes input
- Submit dispatches `addInterview({ ..., completed: false })`
- Interview list: each shows title, type badge, formatted datetime, notes. Delete button on hover dispatches `deleteInterview`.

*Tab 4 — Contacts:*
- "Add Network Contact" dashed button → expands inline form
- Form fields: name (required), role, email, phone, notes
- Submit dispatches `addContact`
- Contact list: each shows name, role, email (mailto link), phone, notes. Delete on hover dispatches `deleteContact`.

---

## 10. Feature: Job Form

### `src/features/form/JobForm.tsx`

Props: `{ job?: JobApplication; onClose: () => void }`

Use `react-hook-form` with `zodResolver`.

**Zod schema fields:**
- `companyName`: `z.string().min(1, "Company name is required")`
- `role`: `z.string().min(1, "Role is required")`
- `salaryRange`: `z.string().optional()`
- `location`: `z.string().optional()`
- `locationType`: `z.enum(["remote", "hybrid", "onsite"])`
- `jobUrl`: `z.string().url("Must be a valid URL").or(z.literal(""))`
- `appliedDate`: `z.string().min(1, "Applied date is required")`
- `phase`: `z.string().min(1)`
- `status`: `z.enum(["active", "offered", "rejected", "ghosted", "withdrawn"])`
- `tagsString`: `z.string().optional()` — comma-separated input, converted to `string[]` on submit
- `notes`: `z.string().optional()`

**Default values when editing:** seed from `job` prop. Tags as `job.tags.join(", ")`.

**Default values when adding:** today's date, `phase: "wishlist"`, `status: "active"`, `locationType: "remote"`.

**On submit:**
```typescript
const tags = data.tagsString?.split(",").map(t => t.trim()).filter(Boolean) ?? [];
const { tagsString, ...rest } = data;
if (job) dispatch(updateApplication({ ...job, ...rest, tags }));
else dispatch(addApplication({ ...rest, tags }));
onClose();
```

**Layout:** 2-column grid for paired fields (company/role, salary/location, locationType/date, phase/status). Full-width for URL and tags. Action buttons right-aligned at bottom.

**Phase select:** Options driven by `useAppSelector(state => state.jobs.phases)`.

---

## 11. Feature: Analytics Dashboard

### `src/features/dashboard/AnalyticsDashboard.tsx`

All data is derived inside the component from `useAppSelector`. No props.

**KPI cards (4-column grid):**

| Card | Value | Icon | Accent color |
|---|---|---|---|
| Total Applications | `applications.length` | `Briefcase` | indigo |
| Active Pipeline | count where `status === "active"` | `TrendingUp` | violet |
| Response Rate | `(respondedApps / trackableApps) * 100`% | `HelpCircle` | cyan |
| Offers Secured | count where `status === "offered"` | `CheckCircle` | emerald |

Response rate: `trackableApps` = applications where `phase !== "wishlist"`. `respondedApps` = trackable apps where `phase` is `"phone"`, `"interview"`, or `"offer"`, OR `status === "rejected"`.

**Chart 1 — Pipeline Funnel Bar Chart (`lg:col-span-2`):**
- Recharts `BarChart` with one `Bar` per phase
- Each bar is a `<Cell>` with a distinct hex color
- Colors: wishlist=#3b82f6, applied=#f59e0b, phone=#a855f7, interview=#6366f1, offer=#10b981
- Show empty state text if no applications

**Chart 2 — Workplace Type Donut Chart:**
- Recharts `PieChart` with `Pie` (`innerRadius=60, outerRadius=80`)
- Colors: Remote=#06b6d4, Hybrid=#6366f1, Onsite=#ec4899
- Center label showing total count (absolutely positioned overlay)
- Color legend below chart
- Filter out types with 0 count

**Chart 3 — Application Timeline Area Chart (`lg:col-span-3`):**
- Group applications by `appliedDate`, count per date
- Sort chronologically, show last 10 active days
- Recharts `AreaChart` with gradient fill (`stopColor="#6366f1"`)
- `CartesianGrid` with dashed lines, no vertical lines

All Recharts tooltips: `contentStyle={{ background: "#1e293b", border: "none", borderRadius: "8px", color: "#fff", fontSize: "11px" }}`

---

## 12. Feature: Spreadsheet Table

### `src/features/table/JobsTable.tsx`

Local state: `sortField` (default `"appliedDate"`), `sortOrder` (default `"desc"`).

Apply the same filter logic as KanbanBoard (from store `searchQuery` + `filters`).

**Sortable columns:** Company, Role, Salary Range, Applied Date, Phase, Status. Each header is a `<button>` with `ArrowUpDown` icon from lucide-react.

**Sort behavior:** Clicking a column that is already the sort field toggles the order. Clicking a new column sets it as sort field with `"desc"` order. Date fields use `Date.getTime()` comparison. String fields use `.toLowerCase()` comparison.

**Table columns:** Company (with external link icon), Role, Salary Range, Workplace (with `MapPin` icon), Applied Date, Phase badge, Status badge, Actions.

**Row behavior:** Full row click dispatches `setActiveApplicationId`. Action column has Eye (view) and Trash (delete with confirm) buttons. Action column clicks must `e.stopPropagation()`.

**Status badge colors:** offered=emerald, rejected=rose, ghosted=slate, default=blue.

**Phase badge colors:** wishlist=blue, applied=amber, phone=purple, interview=indigo, offer=emerald, rejected=rose.

---

## 13. Feature: Interview Calendar

### `src/features/calendar/JobsCalendar.tsx`

Local state: `currentDate` (a `Date` object, initialized to `new Date()`).

**Data preparation:** Reduce all `applications` into a flat array of interview objects, each enriched with `applicationId`, `companyName`, and `role` from the parent application.

**Calendar grid construction:**
1. Get `year` and `month` from `currentDate`
2. `firstDayOfMonth = new Date(year, month, 1).getDay()` → number of empty leading cells (0=Sun)
3. `daysInMonth = new Date(year, month + 1, 0).getDate()`
4. Build a `cells: (Date | null)[]` array — `null` for padding, `Date` for each day
5. Render as CSS grid with 7 columns

**Navigation:** Previous/Next month buttons update `currentDate` to `new Date(year, month ± 1, 1)`.

**Interview matching:** For each cell `Date`, find all interviews where the interview's `date` string parsed to a `Date` has the same year/month/day.

**Event badge on a cell:** Show company name + interview type icon. `Video` icon for video, `Phone` for phone, `Users` for onsite, `Clock` for take-home, `AlertCircle` for other — all from lucide-react. Clicking a badge dispatches `setActiveApplicationId(applicationId)`.

**Today highlight:** The current date cell gets a distinct background color.

**Header row:** Day names: Sun, Mon, Tue, Wed, Thu, Fri, Sat.

---

## 14. Design System

### Color palette (consistent across all components)

- **Neutrals:** `slate-*` scale exclusively. Background: `slate-50` (light), `slate-950` (dark). Cards: `white` / `slate-900`. Borders: `slate-200` / `slate-800`. Text primary: `slate-800` / `slate-100`. Text muted: `slate-400` / `slate-500`.
- **Primary / interactive:** `indigo-600` and `violet-600` — used for buttons, active states, links, progress bars
- **Success / offers:** `emerald-*`
- **Destructive / rejected:** `rose-*`
- **Warning / applied:** `amber-*`

### Typography

- Font: `@fontsource-variable/geist` — import in `index.css`, apply as `font-sans` via Tailwind config
- Body text: `text-sm` (`14px`)
- Metadata / labels: `text-xs` (`12px`) or custom `text-[10px]` / `text-[11px]` for dense UI
- Section labels: uppercase, bold, wide letter-spacing (`tracking-wider`)

### Component sizing conventions

- Cards: `rounded-xl`, `shadow-sm`, border `slate-200/80`
- Large containers: `rounded-2xl`
- Inputs / buttons: `rounded-lg`
- Small badges / tags: `rounded-full`

### Dark mode

Toggle class on `document.documentElement`. All dark variants must be explicitly written (`dark:bg-slate-900`, not `dark:bg-*`). Do not use CSS variables for dark mode — use Tailwind `dark:` variants directly.

### Gradient brand accent

Primary CTA buttons use: `bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700`

---

## 15. File Structure to Produce

```
src/
├── main.tsx
├── index.css
├── App.css                        (can be empty or deleted)
├── types/
│   └── index.ts
├── store/
│   ├── index.ts
│   └── jobsSlice.ts
├── hooks/
│   └── store.ts
├── lib/
│   └── utils.ts
├── app/
│   └── router/
│       └── index.tsx
├── components/
│   ├── layout/
│   │   ├── MainLayout.tsx
│   │   ├── Header.tsx
│   │   └── Sidebar.tsx
│   └── ui/
│       ├── button.tsx             (shadcn — do not write manually)
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── dropdown-menu.tsx
│       ├── input.tsx
│       └── sheet.tsx
└── features/
    ├── kanban/
    │   ├── KanbanBoard.tsx
    │   ├── Column.tsx
    │   └── JobCard.tsx
    ├── detail/
    │   └── JobDetailSheet.tsx
    ├── form/
    │   └── JobForm.tsx
    ├── dashboard/
    │   └── AnalyticsDashboard.tsx
    ├── table/
    │   └── JobsTable.tsx
    └── calendar/
        └── JobsCalendar.tsx
```

---

## 16. Build Order

Follow this order to avoid import-before-definition errors:

1. `src/types/index.ts`
2. `src/lib/utils.ts`
3. Run `npx shadcn@latest add` for all UI components
4. `src/store/jobsSlice.ts` (depends on types)
5. `src/store/index.ts` (depends on slice)
6. `src/hooks/store.ts` (depends on store)
7. `src/features/form/JobForm.tsx` (depends on store, types)
8. `src/features/detail/JobDetailSheet.tsx` (depends on store, form)
9. `src/features/kanban/JobCard.tsx` (depends on store, types)
10. `src/features/kanban/Column.tsx` (depends on types, JobCard)
11. `src/features/kanban/KanbanBoard.tsx` (depends on store, Column, JobCard)
12. `src/features/dashboard/AnalyticsDashboard.tsx` (depends on store)
13. `src/features/table/JobsTable.tsx` (depends on store)
14. `src/features/calendar/JobsCalendar.tsx` (depends on store)
15. `src/components/layout/Sidebar.tsx` (no store dependency)
16. `src/components/layout/Header.tsx` (depends on store, JobForm)
17. `src/components/layout/MainLayout.tsx` (depends on layout components, JobDetailSheet)
18. `src/app/router/index.tsx` (depends on all features and MainLayout)
19. `src/main.tsx` (depends on store and router)

---

## 17. Acceptance Criteria

The build is complete when all of the following are true:

- [ ] `npm run dev` starts without errors
- [ ] `npm run build` compiles without TypeScript errors
- [ ] App loads at `/` and redirects to `/board`
- [ ] Kanban board shows 6 columns with mock data pre-populated
- [ ] Cards are draggable between columns; phase updates immediately
- [ ] Dragging to "Offers" column auto-sets status to "offered"
- [ ] Add Job button opens a modal form; submitting adds a card to the correct column
- [ ] Clicking "Details" on any card opens the detail sheet from the right
- [ ] All four tabs in the detail sheet are functional (add/delete tasks, contacts, interviews)
- [ ] Notes can be edited inline and saved
- [ ] Edit button in detail sheet opens the job form pre-filled; saving updates the card
- [ ] Delete button removes the application with a confirm prompt
- [ ] Search filters cards in real time across all views
- [ ] Location and status filters work in conjunction with search
- [ ] Theme toggle switches light/dark mode across the entire app
- [ ] Dark mode persists across page refresh (stored in localStorage)
- [ ] Analytics page shows correct counts and charts derived from current data
- [ ] Table view is sortable by clicking column headers
- [ ] Calendar view shows interview event badges on correct days
- [ ] Clicking a calendar event badge opens the detail sheet for that job
- [ ] Reset button restores mock data; Clear button empties all applications
- [ ] Refreshing the page preserves all data (localStorage persistence working)
