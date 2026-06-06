import { configureStore } from "@reduxjs/toolkit";
import jobsReducer from "./jobsSlice";
import { api } from "./api";

export const store = configureStore({
  reducer: {
    jobs: jobsReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
