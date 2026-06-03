import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { JobsState, JobApplication, Contact, Interview } from "../types";

const defaultPhases = [
  { id: "wishlist", title: "Wishlist", color: "blue" },
  { id: "applied", title: "Applied", color: "amber" },
  { id: "phone", title: "Phone Screen", color: "purple" },
  { id: "interview", title: "Interviewing", color: "indigo" },
  { id: "offer", title: "Offers", color: "emerald" },
  { id: "rejected", title: "Archived", color: "rose" },
];

const mockApplications: JobApplication[] = [
  {
    id: "mock-1",
    companyName: "Stripe",
    role: "Senior Frontend Engineer",
    salaryRange: "$160,000 - $190,000",
    location: "San Francisco, CA (Hybrid)",
    locationType: "hybrid",
    jobUrl: "https://stripe.com/jobs",
    appliedDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString().split('T')[0], // 15 days ago
    phase: "interview",
    status: "active",
    tags: ["React", "TypeScript", "Referral"],
    notes: "# Interview Preparation\n\nFocus on Stripe's design systems and system design interviews. Read up on their API design guidelines.\n\n- Recruiter call went extremely well, they emphasized coding craftsmanship.\n- Prep standard CSS and React Performance answers.",
    tasks: [
      { id: "t1", title: "Review Stripe API Design Guidelines", completed: true },
      { id: "t2", title: "Practice coding questions on system design", completed: false },
      { id: "t3", title: "Mock interview with Alex", completed: false },
    ],
    contacts: [
      { id: "c1", name: "Sarah Connor", role: "Technical Recruiter", email: "sarah@stripe.com", phone: "+1 (555) 019-2831", notes: "First point of contact. Very helpful." },
      { id: "c2", name: "David Miller", role: "Hiring Manager", email: "david@stripe.com", notes: "Met briefly during initial panel call." }
    ],
    interviews: [
      { id: "i1", title: "Technical Screen", date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), type: "video", completed: true, notes: "Solved the UI component challenge." },
      { id: "i2", title: "Virtual Onsite Panel", date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toISOString(), type: "video", completed: false, notes: "4 hours back-to-back sessions: architecture, coding, behavioral." }
    ]
  },
  {
    id: "mock-2",
    companyName: "Google",
    role: "Software Engineer III",
    salaryRange: "$150,000 - $185,000",
    location: "Mountain View, CA (Onsite)",
    locationType: "onsite",
    jobUrl: "https://careers.google.com",
    appliedDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 28).toISOString().split('T')[0], // 28 days ago
    phase: "applied",
    status: "active",
    tags: ["Algorithms", "C++", "Cold Outreach"],
    notes: "Applied online through a referral. Followed up on LinkedIn with the recruiting lead. Preparing for algorithmic rounds.",
    tasks: [
      { id: "t4", title: "Solve 50 LeetCode Mediums", completed: false },
      { id: "t5", title: "Brush up on Graphs & Trees", completed: true }
    ],
    contacts: [],
    interviews: []
  },
  {
    id: "mock-3",
    companyName: "Vercel",
    role: "Developer Advocate",
    salaryRange: "$140,000 - $170,000",
    location: "Remote (US)",
    locationType: "remote",
    jobUrl: "https://vercel.com/careers",
    appliedDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString().split('T')[0], // 2 days ago
    phase: "wishlist",
    status: "active",
    tags: ["Next.js", "TailwindCSS", "Public Speaking"],
    notes: "Drafting the application video. Focus on Next.js App Router features.",
    tasks: [
      { id: "t6", title: "Record 2-minute intro video", completed: false },
      { id: "t7", title: "Polish Resume for DA role", completed: true }
    ],
    contacts: [
      { id: "c3", name: "Guillermo Rauch", role: "CEO", email: "guillermo@vercel.com", notes: "Interacted briefly on X about a Next.js bug." }
    ],
    interviews: []
  },
  {
    id: "mock-4",
    companyName: "Airbnb",
    role: "Staff UI Engineer",
    salaryRange: "$210,000 - $250,000",
    location: "Remote (US)",
    locationType: "remote",
    jobUrl: "https://careers.airbnb.com",
    appliedDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 40).toISOString().split('T')[0],
    phase: "offer",
    status: "offered",
    tags: ["React Native", "Design Systems", "High Compensation"],
    notes: "Received verbal offer! Written offer letter incoming by Friday. Negotiating compensation structure.",
    tasks: [
      { id: "t8", title: "Review benefits package", completed: true },
      { id: "t9", title: "Negotiate base salary", completed: false }
    ],
    contacts: [
      { id: "c4", name: "Jessica Alba", role: "Principal Recruiter", email: "jessica.a@airbnb.com" }
    ],
    interviews: [
      { id: "i3", title: "Technical Onsite", date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8).toISOString(), type: "video", completed: true }
    ]
  },
  {
    id: "mock-5",
    companyName: "Netflix",
    role: "Senior UI Engineer",
    salaryRange: "$350,000 All-Cash",
    location: "Los Gatos, CA (Onsite)",
    locationType: "onsite",
    jobUrl: "https://jobs.netflix.com",
    appliedDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 45).toISOString().split('T')[0],
    phase: "rejected",
    status: "rejected",
    tags: ["React", "Performance", "System Design"],
    notes: "Ghosted after hiring manager round. Rejected due to headcount freeze, recruiter noted they might re-open in Fall.",
    tasks: [],
    contacts: [],
    interviews: [
      { id: "i4", title: "Hiring Manager chat", date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 38).toISOString(), type: "video", completed: true }
    ]
  }
];

const loadInitialState = (): JobsState => {
  try {
    const serializedState = localStorage.getItem("career_os_jobs_state");
    if (serializedState) {
      const parsed = JSON.parse(serializedState);
      // Ensure we have default fields if they are missing
      return {
        applications: parsed.applications || [],
        phases: parsed.phases || defaultPhases,
        activeApplicationId: parsed.activeApplicationId || null,
        searchQuery: parsed.searchQuery || "",
        filters: parsed.filters || { locationType: "all", tag: "all", status: "all" },
        theme: parsed.theme || "light",
      };
    }
  } catch (e) {
    console.error("Failed to load initial state from localStorage:", e);
  }

  // Fallback to mock data if empty
  return {
    applications: mockApplications,
    phases: defaultPhases,
    activeApplicationId: null,
    searchQuery: "",
    filters: { locationType: "all", tag: "all", status: "all" },
    theme: "light",
  };
};

const initialState: JobsState = loadInitialState();

const jobsSlice = createSlice({
  name: "jobs",
  initialState,
  reducers: {
    addApplication: (state, action: PayloadAction<Omit<JobApplication, "id" | "tasks" | "contacts" | "interviews">>) => {
      const newJob: JobApplication = {
        ...action.payload,
        id: `job_${Date.now()}`,
        tasks: [],
        contacts: [],
        interviews: [],
      };
      state.applications.unshift(newJob);
    },
    updateApplication: (state, action: PayloadAction<Partial<JobApplication> & { id: string }>) => {
      const index = state.applications.findIndex((job) => job.id === action.payload.id);
      if (index !== -1) {
        state.applications[index] = {
          ...state.applications[index],
          ...action.payload,
        };
      }
    },
    deleteApplication: (state, action: PayloadAction<string>) => {
      state.applications = state.applications.filter((job) => job.id !== action.payload);
      if (state.activeApplicationId === action.payload) {
        state.activeApplicationId = null;
      }
    },
    moveApplication: (
      state,
      action: PayloadAction<{ applicationId: string; destinationPhase: string }>
    ) => {
      const { applicationId, destinationPhase } = action.payload;
      const job = state.applications.find((j) => j.id === applicationId);
      if (job) {
        job.phase = destinationPhase;
        
        // Auto update status based on phase
        if (destinationPhase === "offer") {
          job.status = "offered";
        } else if (destinationPhase === "rejected") {
          job.status = "rejected";
        } else {
          job.status = "active";
        }
      }
    },
    addTask: (state, action: PayloadAction<{ applicationId: string; title: string }>) => {
      const { applicationId, title } = action.payload;
      const job = state.applications.find((j) => j.id === applicationId);
      if (job) {
        job.tasks.push({
          id: `task_${Date.now()}`,
          title,
          completed: false,
        });
      }
    },
    toggleTask: (state, action: PayloadAction<{ applicationId: string; taskId: string }>) => {
      const { applicationId, taskId } = action.payload;
      const job = state.applications.find((j) => j.id === applicationId);
      if (job) {
        const task = job.tasks.find((t) => t.id === taskId);
        if (task) {
          task.completed = !task.completed;
        }
      }
    },
    deleteTask: (state, action: PayloadAction<{ applicationId: string; taskId: string }>) => {
      const { applicationId, taskId } = action.payload;
      const job = state.applications.find((j) => j.id === applicationId);
      if (job) {
        job.tasks = job.tasks.filter((t) => t.id !== taskId);
      }
    },
    addContact: (state, action: PayloadAction<{ applicationId: string; contact: Omit<Contact, "id"> }>) => {
      const { applicationId, contact } = action.payload;
      const job = state.applications.find((j) => j.id === applicationId);
      if (job) {
        job.contacts.push({
          ...contact,
          id: `contact_${Date.now()}`,
        });
      }
    },
    updateContact: (state, action: PayloadAction<{ applicationId: string; contact: Contact }>) => {
      const { applicationId, contact } = action.payload;
      const job = state.applications.find((j) => j.id === applicationId);
      if (job) {
        const idx = job.contacts.findIndex((c) => c.id === contact.id);
        if (idx !== -1) {
          job.contacts[idx] = contact;
        }
      }
    },
    deleteContact: (state, action: PayloadAction<{ applicationId: string; contactId: string }>) => {
      const { applicationId, contactId } = action.payload;
      const job = state.applications.find((j) => j.id === applicationId);
      if (job) {
        job.contacts = job.contacts.filter((c) => c.id !== contactId);
      }
    },
    addInterview: (state, action: PayloadAction<{ applicationId: string; interview: Omit<Interview, "id"> }>) => {
      const { applicationId, interview } = action.payload;
      const job = state.applications.find((j) => j.id === applicationId);
      if (job) {
        job.interviews.push({
          ...interview,
          id: `interview_${Date.now()}`,
        });
      }
    },
    updateInterview: (state, action: PayloadAction<{ applicationId: string; interview: Interview }>) => {
      const { applicationId, interview } = action.payload;
      const job = state.applications.find((j) => j.id === applicationId);
      if (job) {
        const idx = job.interviews.findIndex((i) => i.id === interview.id);
        if (idx !== -1) {
          job.interviews[idx] = interview;
        }
      }
    },
    deleteInterview: (state, action: PayloadAction<{ applicationId: string; interviewId: string }>) => {
      const { applicationId, interviewId } = action.payload;
      const job = state.applications.find((j) => j.id === applicationId);
      if (job) {
        job.interviews = job.interviews.filter((i) => i.id !== interviewId);
      }
    },
    setActiveApplicationId: (state, action: PayloadAction<string | null>) => {
      state.activeApplicationId = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setFilters: (
      state,
      action: PayloadAction<Partial<JobsState["filters"]>>
    ) => {
      state.filters = {
        ...state.filters,
        ...action.payload,
      };
    },
    toggleTheme: (state) => {
      state.theme = state.theme === "light" ? "dark" : "light";
    },
    resetToMockData: (state) => {
      state.applications = mockApplications;
      state.activeApplicationId = null;
    },
    clearAllData: (state) => {
      state.applications = [];
      state.activeApplicationId = null;
    }
  },
});

export const {
  addApplication,
  updateApplication,
  deleteApplication,
  moveApplication,
  addTask,
  toggleTask,
  deleteTask,
  addContact,
  updateContact,
  deleteContact,
  addInterview,
  updateInterview,
  deleteInterview,
  setActiveApplicationId,
  setSearchQuery,
  setFilters,
  toggleTheme,
  resetToMockData,
  clearAllData,
} = jobsSlice.actions;

export default jobsSlice.reducer;
