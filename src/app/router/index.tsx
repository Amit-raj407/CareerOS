import { createBrowserRouter, Navigate } from "react-router-dom";
import MainLayout from "@/components/layout/MainLayout";
import KanbanBoard from "@/features/kanban/KanbanBoard";
import AnalyticsDashboard from "@/features/dashboard/AnalyticsDashboard";
import JobsTable from "@/features/table/JobsTable";
import JobsCalendar from "@/features/calendar/JobsCalendar";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/board" replace />,
      },
      {
        path: "board",
        element: <KanbanBoard />,
      },
      {
        path: "dashboard",
        element: <AnalyticsDashboard />,
      },
      {
        path: "table",
        element: <JobsTable />,
      },
      {
        path: "calendar",
        element: <JobsCalendar />,
      },
      {
        path: "*",
        element: <Navigate to="/board" replace />,
      },
    ],
  },
]);
export default router;