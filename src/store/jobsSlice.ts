import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { JobsState } from "../types";

const defaultPhases = [
  { id: "wishlist", title: "Wishlist", color: "blue" },
  { id: "applied", title: "Applied", color: "amber" },
  { id: "phone", title: "Phone Screen", color: "purple" },
  { id: "interview", title: "Interviewing", color: "indigo" },
  { id: "offer", title: "Offers", color: "emerald" },
  { id: "rejected", title: "Archived", color: "rose" },
];

const loadTheme = (): "light" | "dark" => {
  try {
    const saved = localStorage.getItem("career_os_theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // ignore
  }
  return "light";
};

const initialState: JobsState = {
  phases: defaultPhases,
  activeApplicationId: null,
  searchQuery: "",
  filters: { locationType: "all", tag: "all", status: "all" },
  theme: loadTheme(),
};

const jobsSlice = createSlice({
  name: "jobs",
  initialState,
  reducers: {
    setActiveApplicationId: (state, action: PayloadAction<string | null>) => {
      state.activeApplicationId = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<JobsState["filters"]>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    toggleTheme: (state) => {
      state.theme = state.theme === "light" ? "dark" : "light";
      try {
        localStorage.setItem("career_os_theme", state.theme);
      } catch {
        // ignore
      }
    },
  },
});

export const {
  setActiveApplicationId,
  setSearchQuery,
  setFilters,
  toggleTheme,
} = jobsSlice.actions;

export default jobsSlice.reducer;
