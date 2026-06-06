# CareerOS — Implementation Guide

> **Audience:** Developer picking up this codebase cold. Assumes familiarity with TypeScript, component-based UI frameworks, and basic state management concepts.  
> **Codebase status:** Fully functional client-side SPA. No backend, no auth, no external API calls. All data lives in `localStorage`.

---

## 1. What This Is

CareerOS is a developer-focused job application tracker. It gives you four views over the same dataset:

- **Kanban Board** — drag-and-drop pipeline stages (Wishlist → Applied → Phone Screen → Interviewing → Offers → Archived)
- **Analytics Dashboard** — funnel chart, workplace type breakdown, application timeline
- **Spreadsheet Table** — sortable, filterable list view
- **Interview Calendar** — month calendar with interview events

Every view is a different lens on the same Redux store. There is no server. Persistence is handled by a `store.subscribe()` call that serializes the entire Redux state to `localStorage` on every update.

---

## 2. Tech Stack

| Layer | Library | Version | Role |
|---|---|---|---|
| UI runtime | React | 19 | Component rendering |
| Build tool | Vite | 8 | Dev server, bundler |
| Language | TypeScript | 6 | Type safety |
| Routing | React Router | 7 | Client-side routing |
| State | Redux Toolkit | 2 | Global state + actions |
| React-Redux binding | react-redux | 9 | Hooks for store access |
| Forms | react-hook-form | 7 | Form state management |
| Validation | Zod | 4 | Schema-based validation |
| Styling | Tailwind CSS | 4 | Utility-first CSS |
| Component primitives | Radix UI (via shadcn) | 1 | Accessible headless UI |
| Drag and drop | @dnd-kit/core + sortable | 6/10 | Kanban drag interactions |
| Charts | Recharts | 3 | Analytics visualizations |
| Icons | lucide-react | 1 | SVG icon set |

**Dev dependencies of note:** `eslint-plugin-react-hooks` enforces the Rules of Hooks. `@vitejs/plugin-react` enables React Fast Refresh (HMR). Tailwind runs as a Vite plugin (no PostCSS config needed).

---

## 3. Project Structure

```
careeros/
├── index.html                    # Vite entry HTML; mounts <div id="root">
├── vite.config.ts                # Vite config: React plugin, Tailwind, @/ alias
├── tsconfig.app.json             # App-level TS config (strict mode, JSX preserve)
├── components.json               # shadcn/ui CLI config (for adding new components)
│
└── src/
    ├── main.tsx                  # App bootstrap — Redux Provider + RouterProvider
    ├── index.css                 # Global styles, Tailwind base + custom scrollbar
    │
    ├── types/
    │   └── index.ts              # All shared TypeScript interfaces and types
    │
    ├── store/
    │   ├── index.ts              # configureStore, localStorage persistence, exported types
    │   └── jobsSlice.ts          # createSlice: initial state, ALL reducers, mock data
    │
    ├── hooks/
    │   └── store.ts              # useAppSelector, useAppDispatch (typed wrappers)
    │
    ├── lib/
    │   └── utils.ts              # cn() utility — merges clsx + tailwind-merge
    │
    ├── app/
    │   └── router/
    │       └── index.tsx         # createBrowserRouter config; MainLayout as shell
    │
    ├── components/
    │   ├── layout/
    │   │   ├── MainLayout.tsx    # App shell: Sidebar + Header + <Outlet /> + Sheet
    │   │   ├── Header.tsx        # Search, filters, theme toggle, Add Job dialog
    │   │   └── Sidebar.tsx       # Nav links (NavLink with active styling)
    │   │
    │   └── ui/                   # shadcn/ui primitives (treat as a component library)
    │       ├── button.tsx
    │       ├── card.tsx
    │       ├── dialog.tsx
    │       ├── dropdown-menu.tsx
    │       ├── input.tsx
    │       └── sheet.tsx
    │
    └── features/
        ├── kanban/
        │   ├── KanbanBoard.tsx   # DndContext, sensors, filtered jobs, DragOverlay
        │   ├── Column.tsx        # useDroppable, renders JobCards per phase
        │   └── JobCard.tsx       # useDraggable, card UI, opens detail sheet
        │
        ├── detail/
        │   └── JobDetailSheet.tsx # Full job detail: tabs for Overview/Tasks/Interviews/Contacts
        │
        ├── form/
        │   └── JobForm.tsx       # react-hook-form + Zod; handles both Add and Edit
        │
        ├── dashboard/
        │   └── AnalyticsDashboard.tsx # Recharts: Bar, Pie, Area charts over Redux state
        │
        ├── table/
        │   └── JobsTable.tsx     # Sortable/filterable table; client-side sort
        │
        └── calendar/
            └── JobsCalendar.tsx  # Manual calendar grid; interviews as events
```

---

## 4. Core Data Model

All types are defined in `src/types/index.ts`. The root entity is `JobApplication`.

```typescript
interface JobApplication {
  id: string;                    // "job_<timestamp>"
  companyName: string;
  role: string;
  salaryRange?: string;
  location?: string;
  locationType: "remote" | "hybrid" | "onsite";
  jobUrl?: string;
  appliedDate: string;           // ISO date string "YYYY-MM-DD"
  phase: string;                 // matches a Phase.id: "wishlist" | "applied" | "phone" | "interview" | "offer" | "rejected"
  status: "active" | "offered" | "rejected" | "ghosted" | "withdrawn";
  tags: string[];
  notes?: string;
  tasks: Task[];                 // embedded — NOT a separate collection
  contacts: Contact[];           // embedded
  interviews: Interview[];       // embedded
}
```

**Key design decision:** Tasks, contacts, and interviews are embedded arrays inside each `JobApplication` rather than normalized into their own collections. This simplifies localStorage persistence but makes cross-application queries (e.g., "all upcoming interviews") require a full scan — see §9 on backend migration.

`phase` and `status` are separate concepts:
- `phase` = where the application sits in the pipeline (Kanban column)
- `status` = the outcome label (active, offered, rejected, ghosted, withdrawn)

Dragging a card to the "Offers" column auto-sets `status = "offered"`. Dragging to "Archived" sets `status = "rejected"`. All other phases set `status = "active"`. This logic lives in the `moveApplication` reducer.

---

## 5. State Management

The entire application state is one Redux slice: `src/store/jobsSlice.ts`.

### State shape

```typescript
interface JobsState {
  applications: JobApplication[];
  phases: Phase[];                        // Kanban column definitions
  activeApplicationId: string | null;     // Controls JobDetailSheet visibility
  searchQuery: string;                    // Shared across all views
  filters: {
    locationType: string;
    tag: string;
    status: string;
  };
  theme: "light" | "dark";
}
```

### Actions reference

| Action | Payload | Effect |
|---|---|---|
| `addApplication` | `Omit<JobApplication, 'id' \| 'tasks' \| 'contacts' \| 'interviews'>` | Prepends new job |
| `updateApplication` | `Partial<JobApplication> & { id }` | Shallow merge update |
| `deleteApplication` | `string` (id) | Removes job; clears activeApplicationId if match |
| `moveApplication` | `{ applicationId, destinationPhase }` | Updates phase + auto-sets status |
| `addTask` / `toggleTask` / `deleteTask` | `{ applicationId, ... }` | Mutates embedded tasks array |
| `addContact` / `updateContact` / `deleteContact` | `{ applicationId, ... }` | Mutates embedded contacts array |
| `addInterview` / `updateInterview` / `deleteInterview` | `{ applicationId, ... }` | Mutates embedded interviews array |
| `setActiveApplicationId` | `string \| null` | Opens/closes detail sheet |
| `setSearchQuery` | `string` | Updates search; all views re-filter |
| `setFilters` | `Partial<filters>` | Partial filter update |
| `toggleTheme` | — | Flips light/dark; Header useEffect syncs to DOM |
| `resetToMockData` | — | Restores 5 mock applications |
| `clearAllData` | — | Wipes applications array |

### Persistence

`store.subscribe()` in `src/store/index.ts` serializes the full `jobs` state to `localStorage` key `career_os_jobs_state` on every dispatch. On startup, `loadInitialState()` in the slice attempts to deserialize it; falls back to mock data if absent or corrupt.

### Accessing state in components

```typescript
// Reading
const applications = useAppSelector((state) => state.jobs.applications);

// Writing
const dispatch = useAppDispatch();
dispatch(addApplication({ companyName: "Acme", ... }));
```

Always import from `@/hooks/store` — not directly from `react-redux` — to get the typed versions.

---

## 6. Routing

`src/app/router/index.tsx` defines a single layout route at `/` with `MainLayout` as the shell. All four feature routes are children:

```
/           → redirect to /board
/board      → KanbanBoard
/dashboard  → AnalyticsDashboard
/table      → JobsTable
/calendar   → JobsCalendar
/*          → redirect to /board
```

`MainLayout` renders `<Outlet />` where child routes mount. `Sidebar` uses `<NavLink>` which automatically receives an `isActive` boolean to drive active styling.

---

## 7. Forms

`JobForm` (`src/features/form/JobForm.tsx`) serves double duty as both "Add" and "Edit" — it receives an optional `job` prop. When present, `defaultValues` is seeded from the existing job; the submit handler dispatches `updateApplication`. When absent, it dispatches `addApplication`.

Tags are stored as `string[]` in Redux but the form field is a single comma-separated string (`tagsString`). Transformation happens in `onSubmit`:

```typescript
const tags = data.tagsString?.split(",").map(t => t.trim()).filter(Boolean) ?? [];
```

The Zod schema (`jobFormSchema`) validates the URL field with `.url().or(z.literal(""))` to allow either a valid URL or an empty string.

---

## 8. Drag and Drop

The Kanban board uses `@dnd-kit`. Architecture:

- `KanbanBoard` wraps everything in `<DndContext>` and handles `onDragStart` / `onDragEnd`
- `Column` registers each phase as a drop zone via `useDroppable({ id: phase.id })`
- `JobCard` registers each card as a drag source via `useDraggable({ id: job.id })`
- `<DragOverlay>` renders a rotated ghost of the active card while dragging

`PointerSensor` requires 8px movement before activating (prevents accidental drags when clicking "Details"). `TouchSensor` requires a 200ms hold.

On `DragEnd`, if `over.id` is a valid phase ID, `moveApplication` is dispatched.

---

## 9. Getting Started

### Prerequisites

- Node.js 20+
- npm 10+ (or pnpm/yarn — lockfile is npm)

### Setup

```bash
git clone <repo-url>
cd careeros
npm install
npm run dev
```

App runs at `http://localhost:5173`. The `@/` import alias resolves to `src/` (configured in `vite.config.ts`).

### Available scripts

```bash
npm run dev       # Start Vite dev server with HMR
npm run build     # tsc type check + Vite production build → dist/
npm run preview   # Serve the dist/ build locally
npm run lint      # ESLint with react-hooks plugin
```

### Adding new shadcn/ui components

```bash
npx shadcn add <component-name>
```

Components land in `src/components/ui/`. `components.json` in the root configures the CLI (style: new-york, Tailwind CSS v4, `@/` alias).

---

## 10. Known Limitations and TODOs

These are not bugs — they are intentional scope boundaries of the current implementation.

- **No backend / no auth.** Data is local to the browser. Multi-device sync is not possible.
- **Embedded sub-resources.** Tasks, contacts, and interviews are arrays inside `JobApplication`. This makes cross-cutting queries (e.g., "all interviews this week") require a full scan of `applications`.
- **`activeApplicationId` is global state.** Only one job detail sheet can be open at a time. This is intentional but constrains future multi-panel layouts.
- **No pagination.** The table and kanban render all applications. Performance degrades past ~500 records.
- **Calendar is read-only.** You cannot create or edit interviews from the calendar — only view them. Add/edit is in the detail sheet.
- **Tags are a flat string array.** No tag management UI. Deleting a tag from a job requires editing the application.
- **No file attachments.** Resume, cover letter, and related documents cannot be stored.
- **`DashboardPage.tsx` exists but is unused.** The router points directly to `AnalyticsDashboard`. The page wrapper can be removed or used as a layout for the dashboard route.

---

## 11. Backend Migration — Scope and Approach

The frontend is designed cleanly enough that migrating from `localStorage` to a real API is a well-defined exercise. Below is a recommended approach.

### Recommended stack

**API:** Node.js + Hono (or Express) + PostgreSQL via Drizzle ORM  
**Auth:** Clerk or Auth.js (Next-compatible if frontend migrates to Next.js)  
**Hosting:** Railway, Render, or Supabase for the database

### Data model changes

The embedded sub-resource design (tasks/contacts/interviews inside `JobApplication`) should be normalized into separate tables in the database:

```sql
-- Core tables
users (id, email, created_at)
job_applications (id, user_id, company_name, role, salary_range, location,
                  location_type, job_url, applied_date, phase, status, notes,
                  tags jsonb, created_at, updated_at)

-- Normalized from embedded arrays
tasks (id, application_id, title, completed, due_date)
contacts (id, application_id, name, role, email, phone, notes)
interviews (id, application_id, title, date, type, completed, notes)
```

`tags` can stay as a `jsonb` column for simplicity, or be normalized into a many-to-many `application_tags` table if you need tag-based analytics or a tag management UI.

### API surface

The Redux actions map 1:1 to REST endpoints:

```
POST   /api/applications                    → addApplication
PATCH  /api/applications/:id                → updateApplication
DELETE /api/applications/:id                → deleteApplication
PATCH  /api/applications/:id/phase          → moveApplication

POST   /api/applications/:id/tasks          → addTask
PATCH  /api/applications/:id/tasks/:taskId  → toggleTask
DELETE /api/applications/:id/tasks/:taskId  → deleteTask

POST   /api/applications/:id/contacts       → addContact
PATCH  /api/applications/:id/contacts/:cid  → updateContact
DELETE /api/applications/:id/contacts/:cid  → deleteContact

POST   /api/applications/:id/interviews     → addInterview
PATCH  /api/applications/:id/interviews/:id → updateInterview
DELETE /api/applications/:id/interviews/:id → deleteInterview
```

### Frontend migration path

1. **Replace the Redux slice's local-state logic with async thunks (RTK Query is cleaner).** Instead of `createSlice` reducers that mutate local state, each action becomes an API call. RTK Query (`@reduxjs/toolkit/query/react`) can replace the entire `jobsSlice` with a single `createApi` block that generates hooks automatically.

2. **Remove the `store.subscribe()` localStorage persistence** in `src/store/index.ts` — no longer needed once the API is the source of truth.

3. **Add optimistic updates.** For drag-and-drop phase changes, update Redux state immediately on `dragEnd` and roll back if the API call fails. RTK Query has built-in optimistic update support.

4. **Authentication boundary.** Wrap the `router` with an auth guard. If using React Router, add a loader to the root route that checks session state and redirects to `/login` if unauthenticated.

5. **Loading and error states.** Currently missing because all data is synchronous. Once async, every `useAppSelector` for `applications` should be paired with `isLoading` / `isError` state from RTK Query.

### What does NOT need to change

- All feature components (`KanbanBoard`, `JobDetailSheet`, `JobForm`, etc.) dispatch the same Redux actions — they are decoupled from whether those actions hit `localStorage` or a real API.
- The type definitions in `src/types/index.ts` map cleanly to the proposed DB schema.
- The routing config is unchanged.
- The Tailwind + shadcn UI layer is entirely unaffected.

The Redux slice is the only file that fundamentally changes during the migration. Everything else is additive.

---

## 12. Extension Ideas

These are features that fit naturally into the current architecture and could be implemented without significant restructuring:

- **Resume version tracker** — attach a resume snapshot (name + date) per application; stored as a `resumes` array inside `JobApplication`
- **Email template generator** — a "Generate Follow-Up" action per job that opens a pre-filled template using the company name, role, and contact email
- **Export to CSV/JSON** — straightforward: serialize `state.jobs.applications` and trigger a browser download
- **Reminder notifications** — use the Web Notifications API; trigger for interviews where `date` is within 24 hours and `completed` is false
- **Kanban swimlanes by status** — a secondary grouping layer within each phase column (e.g., separate active vs. ghosted within "Applied")
- **AI cover letter / outreach draft** — call a Claude API endpoint server-side, pass `{ companyName, role, notes, contacts }` as context; requires backend
- **Browser extension** — one-click "Add to CareerOS" from a job listing page; would POST to the API endpoint and pre-fill `companyName`, `role`, and `jobUrl` by scraping the DOM

---

## 13. Backend (NestJS)

A NestJS REST API has been added to the project in the `backend/` folder.

### Stack

| Layer | Package |
|---|---|
| Framework | NestJS 10 |
| Database | MongoDB Atlas via `@nestjs/mongoose` + `mongoose` 8 |
| Config | `@nestjs/config` (reads `.env`) |
| Validation | `class-validator` + `class-transformer` |

### Setup

```bash
cd backend
cp .env.example .env
# Fill in your MONGO_URI in .env
npm run start:dev
```

The API runs at `http://localhost:3000`.

### Environment Variables

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string (required) |
| `PORT` | Port to listen on (default: 3000) |
| `FRONTEND_ORIGIN` | Production frontend URL for CORS (optional) |

### API Endpoints

```
GET    /api/applications
POST   /api/applications
PATCH  /api/applications/:id
DELETE /api/applications/:id

PATCH  /api/applications/:id/phase        → updates phase + auto-sets status

POST   /api/applications/:id/tasks
PATCH  /api/applications/:id/tasks/:taskId
DELETE /api/applications/:id/tasks/:taskId

POST   /api/applications/:id/contacts
PATCH  /api/applications/:id/contacts/:contactId
DELETE /api/applications/:id/contacts/:contactId

POST   /api/applications/:id/interviews
PATCH  /api/applications/:id/interviews/:interviewId
DELETE /api/applications/:id/interviews/:interviewId
```

### Data Design

Tasks, contacts, and interviews are stored as **embedded sub-documents** inside each `Application` MongoDB document, matching the frontend Redux store shape exactly. Each sub-document has a MongoDB `_id` (ObjectId) that is serialized to a plain string `id` in API responses.

### Phase Move Logic

`PATCH /api/applications/:id/phase` accepts `{ "destinationPhase": "offer" }` and automatically derives `status`:
- `"offer"` → status `"offered"`
- `"rejected"` → status `"rejected"`
- anything else → status `"active"`

This mirrors the `moveApplication` Redux reducer in `src/store/jobsSlice.ts`.

### File Structure

```
backend/
├── src/
│   ├── main.ts                          # Bootstrap, CORS, global ValidationPipe
│   ├── app.module.ts                    # ConfigModule + MongooseModule + ApplicationsModule
│   └── applications/
│       ├── applications.module.ts
│       ├── applications.controller.ts   # All HTTP route handlers
│       ├── applications.service.ts      # All business logic
│       ├── schemas/
│       │   └── application.schema.ts    # Mongoose schema with embedded sub-documents
│       └── dto/                         # 9 DTO files (create/update per resource)
├── .env.example
└── .gitignore
```
