import { configureStore } from "@reduxjs/toolkit";
import jobsReducer from "./jobsSlice";

export const store = configureStore({
  reducer: {
    jobs: jobsReducer,
  },
});

// Subscribe to store updates to persist the state in local storage
store.subscribe(() => {
  try {
    const state = store.getState().jobs;
    localStorage.setItem("career_os_jobs_state", JSON.stringify(state));
  } catch (e) {
    console.error("Could not save state to localStorage:", e);
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;
export type GetState = typeof store.getState;
export type Dispatch = typeof store.dispatch;
export type Action = ReturnType<AppStore["dispatch"]>;
