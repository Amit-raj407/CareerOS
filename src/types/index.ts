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
  title: string; // e.g. "Screening Call", "Technical Round"
  date: string;  // ISO datetime string
  type: "phone" | "video" | "onsite" | "take-home" | "other";
  completed: boolean;
  notes?: string;
}

export type LocationType = "remote" | "hybrid" | "onsite";

export type ApplicationStatus = "active" | "offered" | "rejected" | "ghosted" | "withdrawn";

export interface JobApplication {
  id: string;
  companyName: string;
  role: string;
  salaryRange?: string;
  location?: string;
  locationType: LocationType;
  jobUrl?: string;
  appliedDate: string; // ISO date string
  phase: string;       // e.g. "wishlist", "applied", etc.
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
  color: string; // Tailwind accent border/bg color values
}

export interface JobsState {
  applications: JobApplication[];
  phases: Phase[];
  activeApplicationId: string | null;
  searchQuery: string;
  filters: {
    locationType: string; // "all", "remote", "hybrid", "onsite"
    tag: string;          // "all" or specific tag
    status: string;       // "all", "active", "offered", "rejected", etc.
  };
  theme: "light" | "dark";
}
