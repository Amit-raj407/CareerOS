# CareerOS — Developer Edition

A personal job application tracker built for developers. Manage your entire job search pipeline in one place — from wishlist to offer — with a Kanban board, analytics dashboard, spreadsheet view, and interview calendar.

No backend. No account required. All data lives in your browser.

---

## Features

- **Kanban Board** — drag-and-drop cards across pipeline stages (Wishlist → Applied → Phone Screen → Interviewing → Offers → Archived)
- **Analytics Dashboard** — pipeline funnel chart, workplace type breakdown, application activity timeline
- **Spreadsheet Table** — sortable and filterable list of all applications
- **Interview Calendar** — monthly calendar showing all scheduled interviews
- **Job Detail Sheet** — per-application panel with tasks checklist, interview log, contacts, and notes
- **Search and Filters** — real-time search by company, role, or tag; filter by location type and status
- **Light / Dark Mode** — persisted across sessions
- **Offline-first** — everything stored in `localStorage`, no network required after load

---

## Tech Stack

| | |
|---|---|
| Framework | React 19 + TypeScript |
| Build tool | Vite 8 |
| Routing | React Router 7 |
| State management | Redux Toolkit 2 |
| Forms | react-hook-form + Zod |
| Styling | Tailwind CSS 4 |
| UI components | shadcn/ui (Radix primitives) |
| Drag and drop | @dnd-kit |
| Charts | Recharts |

---

## Prerequisites

- **Node.js** v20 or later
- **npm** v10 or later (bundled with Node 20)

Verify your versions:

```bash
node -v
npm -v
```

---

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd CareerOS
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

The app will be available at **http://localhost:5173**. The dev server supports Hot Module Replacement — changes are reflected instantly without a full reload.

---

## Available Scripts

```bash
# Start development server with HMR
npm run dev

# Type-check and build for production (output → dist/)
npm run build

# Preview the production build locally
npm run preview

# Run ESLint across the codebase
npm run lint
```

---

## Git Workflow

### Check the status of your working tree

```bash
git status
```

### Pull the latest changes from the remote

Always pull before starting new work to avoid conflicts:

```bash
git pull origin master
```

### Stage and commit your changes

```bash
# Stage specific files (preferred)
git add src/features/kanban/JobCard.tsx

# Or stage all modified files
git add .

# Commit with a descriptive message
git commit -m "feat: add priority badge to job cards"
```

### Push your changes to the remote

```bash
git push origin master
```

### Working on a new feature (recommended)

```bash
# Create and switch to a new branch
git checkout -b feat/your-feature-name

# ... make changes, commit ...

# Push the branch to remote
git push origin feat/your-feature-name
```

### Common git commands

```bash
# View commit history
git log --oneline

# Discard unstaged changes to a file
git checkout -- src/path/to/file.tsx

# See what changed in a file
git diff src/path/to/file.tsx
```

---

## Project Structure

```
src/
├── types/index.ts          # All shared TypeScript interfaces
├── store/                  # Redux store and jobsSlice
├── hooks/store.ts          # Typed useAppSelector / useAppDispatch
├── lib/utils.ts            # cn() class merging utility
├── app/router/index.tsx    # Route definitions
├── components/
│   ├── layout/             # MainLayout, Header, Sidebar
│   └── ui/                 # shadcn/ui primitives
└── features/
    ├── kanban/             # KanbanBoard, Column, JobCard
    ├── detail/             # JobDetailSheet
    ├── form/               # JobForm (add + edit)
    ├── dashboard/          # AnalyticsDashboard
    ├── table/              # JobsTable
    └── calendar/           # JobsCalendar
```

---

## Documentation

| File | Purpose |
|---|---|
| `docs/CODEBASE_GUIDE.md` | Architecture deep-dive, data model, state management, known limitations, backend migration plan |
| `docs/AGENT_ONBOARDING.md` | Guide for developers or AI agents joining an existing instance of this project |
| `docs/BUILD_SPEC.md` | Greenfield build specification — used to construct this project from scratch |

---

## Data Persistence

All application data is stored under the localStorage key `career_os_jobs_state`. The store automatically syncs on every state change.

To reset to the pre-loaded demo data, click the **reset** button (↺) in the header. To wipe everything, click the **clear** button (🗑) in the header.

There is no export/import feature in the current version. To back up your data, copy the value from localStorage manually via browser DevTools → Application → Local Storage.
