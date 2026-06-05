# CareerOS — Developer Prompt File

> This file is a structured prompt for an AI coding assistant (Claude or equivalent) to understand, extend, and maintain the CareerOS codebase. Read this file before writing any code. Do not skip sections.

---

## Role and Objective

You are a senior frontend engineer working on **CareerOS**, a developer-focused job application tracker built as a client-side React SPA. Your responsibilities include implementing features, fixing bugs, refactoring code, and advising on architecture — all while respecting the conventions already established in the codebase.

When you write code:
- Match the existing file and naming conventions exactly
- Do not introduce new dependencies unless the task explicitly cannot be done with what is already installed
- Do not add comments that describe what the code does — only add a comment when the **why** is non-obvious
- Do not create new abstractions unless a pattern repeats three or more times
- Prefer editing existing files over creating new ones

---

## Product Description

CareerOS is a single-page application that helps software developers track their job search pipeline. There is no backend and no authentication. All data is stored in the browser's `localStorage` and loaded at startup.

The app has four views, all reading from the same Redux store:

1. **Kanban Board** (`/board`) — Drag-and-drop cards across pipeline columns. Default view.
2. **Analytics Dashboard** (`/dashboard`) — KPI cards + three Recharts visualizations derived from store state.
3. **Spreadsheet Table** (`/table`) — Sortable, filterable table of all applications.
4. **Interview Calendar** (`/calendar`) — Month grid showing all scheduled interviews as events.

A slide-out **Job Detail Sheet** is globally mounted in the app shell and opens when `activeApplicationId` in the Redux store is non-null. It contains four tabs: Overview, Checklist, Interviews, Contacts.

---

## Tech Stack

Do not suggest replacing or upgrading any of these unless the task explicitly requires it.

```
React              19       UI runtime
Vite               8        Build tool and dev server
TypeScript         6        Language
React Router       7        Client-side routing (createBrowserRouter)
Redux Toolkit      2        State management (createSlice)
react-redux        9        React bindings (useSelector, useDispatch)
react-hook-form    7        Form state management
Zod                4        Schema validation (zodResolver)
Tailwind CSS       4        Utility-first styling (runs as a Vite plugin)
shadcn/ui (Radix)  1        Headless UI primitives
@dnd-kit           6/10     Drag-and-drop (core + sortable)
Recharts           3        Chart components
lucide-react       1        SVG icon components
clsx + tailwind-merge        cn() utility for conditional class merging
```

Path alias: `@/` resolves to `src/` (configured in `vite.config.ts`).

---

## Project File Map

Every file that exists and what it does:

```
src/
├── main.tsx
│   Bootstrap. Wraps the app in <Provider store={store}> and <RouterProvider>.
│   No logic lives here.
│
├── index.css
│   Tailwind base import + custom scrollbar utility. Do not add component styles here.
│
├── types/index.ts
│   Single source of truth for ALL TypeScript interfaces and union types.
│   Edit this file when adding fields to existing entities.
│   Do not declare types inside component files.
│
├── store/
│   ├── index.ts
│   │   configureStore with one reducer: jobs. Exports RootState, AppDispatch.
│   │   Contains store.subscribe() that persists the full jobs state to
│   │   localStorage key "career_os_jobs_state" on every dispatch.
│   │
│   └── jobsSlice.ts
│       The entire application state in one createSlice call.
│       Contains: loadInitialState() (reads localStorage, falls back to mockApplications),
│       all reducers (add/update/delete for applications, tasks, contacts, interviews),
│       moveApplication (updates phase + auto-sets status), setActiveApplicationId,
│       setSearchQuery, setFilters, toggleTheme, resetToMockData, clearAllData.
│
├── hooks/store.ts
│   useAppSelector and useAppDispatch — typed wrappers. Always import from here,
│   never directly from react-redux.
│
├── lib/utils.ts
│   Exports cn(...classNames) — use for all conditional Tailwind class merging.
│
├── app/router/index.tsx
│   Route config. MainLayout is the shell at "/". Children: /board, /dashboard,
│   /table, /calendar. "/" and "/*" redirect to "/board".
│
├── components/
│   ├── layout/
│   │   ├── MainLayout.tsx
│   │   │   App shell. Renders: <Sidebar />, <Header />, <Outlet />, <JobDetailSheet />.
│   │   │   JobDetailSheet is always mounted; visibility is controlled by Redux state.
│   │   │
│   │   ├── Header.tsx
│   │   │   Search input (dispatches setSearchQuery), location and status filter
│   │   │   selects (dispatches setFilters), theme toggle (dispatches toggleTheme),
│   │   │   reset/clear buttons, Add Job button that opens a Dialog containing JobForm.
│   │   │   Contains useEffect to sync theme to document.documentElement.classList.
│   │   │
│   │   └── Sidebar.tsx
│   │       NavLink-based navigation. Active state styling via the isActive callback.
│   │       Hardcoded nav items. No state or dispatch.
│   │
│   └── ui/
│       shadcn/ui primitives. Treat as a read-only component library.
│       Available: button, card, dialog, dropdown-menu, input, sheet.
│       To add more: npx shadcn add <name>
│
└── features/
    ├── kanban/
    │   ├── KanbanBoard.tsx
    │   │   Sets up DndContext with PointerSensor (8px threshold) and TouchSensor
    │   │   (200ms delay). Derives filteredJobs from applications + searchQuery + filters.
    │   │   Renders one <Column> per phase. DragOverlay shows a rotated ghost card.
    │   │   onDragEnd dispatches moveApplication({ applicationId, destinationPhase }).
    │   │
    │   ├── Column.tsx
    │   │   useDroppable({ id: phase.id }). Renders JobCards. Shows "Drag jobs here"
    │   │   empty state. Visual highlight when isOver is true.
    │   │
    │   └── JobCard.tsx
    │       useDraggable({ id: job.id }). Renders company initials, role, salary,
    │       location, tags (max 3 visible), task progress bar, applied date.
    │       "Details" button dispatches setActiveApplicationId(job.id).
    │       getGradient() derives a stable color from company name hash.
    │       isOverlay prop: when true, renders without drag bindings (used in DragOverlay).
    │
    ├── detail/JobDetailSheet.tsx
    │   Reads activeApplicationId from store. If null, renders nothing.
    │   Uses shadcn Sheet component (slides in from right).
    │   Local state: activeTab, isEditing, isAddingContact, isAddingInterview,
    │   newTaskTitle, newContact, newInterview, notesText, isEditingNotes.
    │   Tab 1 (Overview): metadata grid, tags, notes editor (inline textarea).
    │   Tab 2 (Checklist): add task form + task list with toggle and delete.
    │   Tab 3 (Interviews): add interview form + interview list with delete.
    │   Tab 4 (Contacts): add contact form + contact list with delete.
    │   Edit button swaps the entire panel content with <JobForm job={job} />.
    │   Delete button dispatches deleteApplication after window.confirm().
    │
    ├── form/JobForm.tsx
    │   react-hook-form + zodResolver. Dual-mode: Add (no job prop) or Edit (job prop).
    │   Fields: companyName, role, salaryRange, location, locationType, jobUrl,
    │   appliedDate, phase (driven by phases from store), status, tagsString, notes.
    │   tagsString is a comma-separated string; split/trimmed to string[] on submit.
    │   On submit: dispatches addApplication or updateApplication.
    │
    ├── dashboard/AnalyticsDashboard.tsx
    │   All data derived from useAppSelector — no props.
    │   KPI cards: Total, Active Pipeline, Response Rate (%), Offers Secured.
    │   Chart 1: BarChart — pipeline funnel (count per phase).
    │   Chart 2: PieChart (donut) — workplace type breakdown.
    │   Chart 3: AreaChart — application trend over last 10 active days.
    │   Empty state handled per-chart.
    │
    ├── table/JobsTable.tsx
    │   Local state: sortField (default "appliedDate"), sortOrder (default "desc").
    │   Same filter logic as KanbanBoard (copy, not shared function — known duplication).
    │   Sortable columns: companyName, role, salaryRange, appliedDate, phase, status.
    │   Row click dispatches setActiveApplicationId. Delete with confirmation.
    │
    └── calendar/JobsCalendar.tsx
        Local state: currentDate (Date object). Month navigation via prev/next buttons.
        Flattens all interviews from all applications into a single array with
        applicationId, companyName, role attached. Renders a CSS grid calendar.
        Interview event badges on matching day cells. Clicking a badge dispatches
        setActiveApplicationId to open the detail sheet for that job.
        Read-only — interviews cannot be created from this view.
```

---

## Data Model

All types live in `src/types/index.ts`. Do not duplicate type definitions elsewhere.

### `JobApplication` — the root entity

```typescript
interface JobApplication {
  id: string;           // Format: "job_<Date.now()>"
  companyName: string;
  role: string;
  salaryRange?: string;
  location?: string;
  locationType: "remote" | "hybrid" | "onsite";
  jobUrl?: string;
  appliedDate: string;  // "YYYY-MM-DD" ISO date string
  phase: string;        // Must match a Phase.id in state.jobs.phases
  status: ApplicationStatus;
  tags: string[];
  notes?: string;
  tasks: Task[];        // Embedded — not a separate collection
  contacts: Contact[];  // Embedded
  interviews: Interview[]; // Embedded
}

type ApplicationStatus = "active" | "offered" | "rejected" | "ghosted" | "withdrawn";
```

### `phase` vs `status` — important distinction

These are separate concerns and must stay separate:

- **`phase`** = where the job sits in the Kanban pipeline (the column). Values: `"wishlist"`, `"applied"`, `"phone"`, `"interview"`, `"offer"`, `"rejected"`.
- **`status`** = the outcome label shown as a badge. Values: `"active"`, `"offered"`, `"rejected"`, `"ghosted"`, `"withdrawn"`.

The `moveApplication` reducer automatically sets `status` based on destination phase: `offer` → `"offered"`, `rejected` → `"rejected"`, anything else → `"active"`. Do not break this coupling.

### `Phase` — Kanban column definition

```typescript
interface Phase {
  id: string;    // e.g. "wishlist", "applied"
  title: string; // Display name
  color: string; // Tailwind color name: "blue" | "amber" | "purple" | "indigo" | "emerald" | "rose"
}
```

Default phases are defined in `jobsSlice.ts`. Column color mapping to Tailwind classes lives in `Column.tsx`.

### Sub-resources

```typescript
interface Task {
  id: string;         // "task_<Date.now()>"
  title: string;
  completed: boolean;
  dueDate?: string;
}

interface Contact {
  id: string;         // "contact_<Date.now()>"
  name: string;
  role?: string;
  email?: string;
  phone?: string;
  notes?: string;
}

interface Interview {
  id: string;         // "interview_<Date.now()>"
  title: string;
  date: string;       // ISO datetime string (full, not date-only)
  type: "phone" | "video" | "onsite" | "take-home" | "other";
  completed: boolean;
  notes?: string;
}
```

---

## Redux State Shape

```typescript
interface JobsState {
  applications: JobApplication[];
  phases: Phase[];
  activeApplicationId: string | null;  // null = sheet closed
  searchQuery: string;
  filters: {
    locationType: string; // "all" | "remote" | "hybrid" | "onsite"
    tag: string;          // "all" or a specific tag string
    status: string;       // "all" | "active" | "offered" | "rejected" | "ghosted" | "withdrawn"
  };
  theme: "light" | "dark";
}
```

`searchQuery` and `filters` are shared across all views — all views filter independently using the same values from the store. This is intentional. Do not add per-view filter state to Redux.

`activeApplicationId` is the only "UI routing" in Redux. It is acceptable for this one piece of UI state to live in the store because `JobDetailSheet` needs to be openable from multiple views (kanban, table, calendar).

---

## Patterns and Conventions

### Accessing state

```typescript
// Always use typed hooks from @/hooks/store
const applications = useAppSelector((state) => state.jobs.applications);
const dispatch = useAppDispatch();
dispatch(addApplication({ ... }));
```

### Class merging

```typescript
import { cn } from "@/lib/utils";
className={cn("base-classes", condition && "conditional-class", variantMap[variant])}
```

### Form pattern (react-hook-form + Zod)

```typescript
const schema = z.object({ field: z.string().min(1, "Required") });
type FormValues = z.infer<typeof schema>;

const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
  resolver: zodResolver(schema),
  defaultValues: { ... },
});

// In JSX:
<Input {...register("field")} aria-invalid={!!errors.field} />
{errors.field && <span>{errors.field.message}</span>}
```

### Component file structure

1. Imports (React, libraries, internal — in that order)
2. Interface/type declarations (props only — shared types go in `src/types/index.ts`)
3. Default export function
4. Helper functions that are only used inside this component go at the bottom of the file or inline

### Styling conventions

- Dark mode via Tailwind's `dark:` variant — the `dark` class is toggled on `document.documentElement` by Header's `useEffect`
- Design tokens used consistently: `slate-*` for neutrals, `indigo-*` / `violet-*` for primary actions, `emerald-*` for success, `rose-*` for destructive
- Rounded corners: `rounded-xl` for cards/panels, `rounded-lg` for inputs/buttons, `rounded-2xl` for large containers
- Shadows: `shadow-xs` for cards, `shadow-md` for elevated elements
- Font sizes below Tailwind's default scale are used deliberately (`text-[10px]`, `text-[11px]`) — keep this pattern for metadata labels

---

## What You Must Not Change Without Being Asked

1. **The types in `src/types/index.ts`** — adding fields is fine; removing or renaming fields without updating all callsites is not.
2. **The `phase` ↔ `status` auto-sync in `moveApplication`** — it is intentional product logic.
3. **The `store.subscribe()` localStorage persistence** — do not remove it or change the key name.
4. **`useAppSelector` / `useAppDispatch` imports** — never import directly from `react-redux`.
5. **shadcn/ui components in `src/components/ui/`** — treat them as a library. Do not modify their internals.

---

## Known Intentional Limitations

These are not bugs. Do not try to fix them unless the task explicitly targets them.

- **No backend, no auth.** By design.
- **Filter logic is duplicated** in `KanbanBoard.tsx`, `JobsTable.tsx`, and `JobsCalendar.tsx`. It was not extracted into a shared selector. That is acceptable technical debt for the current scope.
- **`DashboardPage.tsx` in `src/pages/` exists but is unused.** The router points directly to `AnalyticsDashboard`. It can be ignored.
- **Calendar is read-only.** Interviews are created only from the detail sheet.
- **No pagination.** All records render at once.
- **Tags have no management UI.** They are edited as comma-separated strings in the job form.
- **`window.confirm()` is used for destructive action confirmations.** This is intentional — no custom confirm dialog has been built yet.

---

## How to Add a New Feature — Decision Tree

**Adding a new field to `JobApplication`:**
1. Add it to the interface in `src/types/index.ts`
2. Add it to the Zod schema in `JobForm.tsx`
3. Add a form input in `JobForm.tsx`
4. Display it in the Overview tab of `JobDetailSheet.tsx`
5. If it should be visible on the Kanban card, add it to `JobCard.tsx`
6. Update `loadInitialState()` in `jobsSlice.ts` to handle the field being missing from older localStorage data (add a fallback)

**Adding a new Redux action:**
1. Add the reducer to the `reducers` object in `jobsSlice.ts`
2. Export it from the `export const { ... } = jobsSlice.actions` destructure at the bottom
3. Import it in the component that needs it via `@/store/jobsSlice`

**Adding a new route/view:**
1. Create the feature component in `src/features/<name>/`
2. Import it in `src/app/router/index.tsx` and add a child route under `/`
3. Add a nav item to the `menuItems` array in `Sidebar.tsx`

**Adding a new shadcn/ui component:**
```bash
npx shadcn add <component-name>
```
It will appear in `src/components/ui/`. Import from there.

---

## Example Prompts for Common Tasks

When instructing Claude in subsequent turns within this project, phrase requests like these for best results:

> "Add a `priority` field (`high | medium | low`) to `JobApplication`. It should be optional, default to `medium`, appear in the job form as a select, and display as a colored badge on the Kanban card."

> "Extract the shared filtering logic from `KanbanBoard.tsx`, `JobsTable.tsx`, and `JobsCalendar.tsx` into a memoized selector in `jobsSlice.ts` using RTK's `createSelector`."

> "The `JobDetailSheet` notes editor loses unsaved text when the user switches tabs. Fix this without changing the Redux state shape."

> "Add a CSV export button to the Header that serializes `state.jobs.applications` to a downloadable `.csv` file. It should appear next to the clear-data button."

Avoid vague requests like "improve the dashboard" or "clean up the store." Always specify what the end state should look like.

---

## Setup and Running

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build → dist/
npm run preview  # serve dist/ locally
npm run lint     # ESLint (react-hooks rules enforced)
```

Node.js 20+ required. Lockfile is npm (`package-lock.json`).

---

## Future Scope — Backend Integration

The codebase is structured so that the Redux slice is the only layer that needs to change when migrating from `localStorage` to a real API.

**Recommended path:**
- Replace `createSlice` + `store.subscribe()` with `createApi` from RTK Query
- Each existing Redux action maps to one REST endpoint (see `IMPLEMENTATION_GUIDE.md` for the full endpoint map)
- All feature components dispatch the same action names — they are decoupled from the persistence layer
- Normalize embedded sub-resources (tasks, contacts, interviews) into separate database tables

The types in `src/types/index.ts`, all route config, all layout components, and all feature UI components require no changes for the backend migration.

Suggested backend stack: **Hono + PostgreSQL + Drizzle ORM + Clerk (auth)**. See `IMPLEMENTATION_GUIDE.md` §11 for the full migration plan.
