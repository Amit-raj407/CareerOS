import { useDroppable } from "@dnd-kit/core";
import type { Phase, JobApplication } from "@/types";
import JobCard from "./JobCard";

interface ColumnProps {
  phase: Phase;
  jobs: JobApplication[];
}

export default function Column({ phase, jobs }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: phase.id,
  });

  // Map phase colors to Tailwind CSS classes
  const getHeaderColors = (color: string) => {
    switch (color) {
      case "blue":
        return {
          bg: "bg-blue-50 dark:bg-blue-950/30",
          border: "border-blue-200 dark:border-blue-900/50",
          text: "text-blue-700 dark:text-blue-400",
          dot: "bg-blue-500",
        };
      case "amber":
        return {
          bg: "bg-amber-50 dark:bg-amber-950/30",
          border: "border-amber-200 dark:border-amber-900/50",
          text: "text-amber-700 dark:text-amber-400",
          dot: "bg-amber-500",
        };
      case "purple":
        return {
          bg: "bg-purple-50 dark:bg-purple-950/30",
          border: "border-purple-200 dark:border-purple-900/50",
          text: "text-purple-700 dark:text-purple-400",
          dot: "bg-purple-500",
        };
      case "indigo":
        return {
          bg: "bg-indigo-50 dark:bg-indigo-950/30",
          border: "border-indigo-200 dark:border-indigo-900/50",
          text: "text-indigo-700 dark:text-indigo-400",
          dot: "bg-indigo-500",
        };
      case "emerald":
        return {
          bg: "bg-emerald-50 dark:bg-emerald-950/30",
          border: "border-emerald-200 dark:border-emerald-900/50",
          text: "text-emerald-700 dark:text-emerald-400",
          dot: "bg-emerald-500",
        };
      case "rose":
        return {
          bg: "bg-rose-50 dark:bg-rose-950/30",
          border: "border-rose-200 dark:border-rose-900/50",
          text: "text-rose-700 dark:text-rose-400",
          dot: "bg-rose-500",
        };
      default:
        return {
          bg: "bg-slate-50 dark:bg-slate-900/30",
          border: "border-slate-200 dark:border-slate-800",
          text: "text-slate-700 dark:text-slate-300",
          dot: "bg-slate-500",
        };
    }
  };

  const styleColors = getHeaderColors(phase.color);

  return (
    <div
      ref={setNodeRef}
      className={`w-[290px] shrink-0 flex flex-col rounded-2xl border bg-slate-50/50 dark:bg-slate-900/20 p-4 transition-all duration-200 ${
        isOver
          ? "border-indigo-500 dark:border-indigo-400 bg-indigo-50/20 dark:bg-indigo-950/10 shadow-inner"
          : "border-slate-200/60 dark:border-slate-800/60"
      }`}
    >
      {/* Column Header */}
      <div className={`flex items-center justify-between border rounded-xl px-3 py-2 mb-4 shadow-xs ${styleColors.bg} ${styleColors.border}`}>
        <div className="flex items-center gap-2 min-w-0">
          <span className={`h-2 w-2 rounded-full ${styleColors.dot} shrink-0`}></span>
          <h3 className={`font-semibold text-xs leading-none tracking-tight truncate ${styleColors.text}`}>
            {phase.title}
          </h3>
        </div>
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 text-slate-500 dark:text-slate-400 shadow-2xs">
          {jobs.length}
        </span>
      </div>

      {/* Cards List */}
      <div className="flex-1 flex flex-col gap-3 overflow-y-auto max-h-[calc(100vh-14.5rem)] pr-1.5 scrollbar-thin">
        {jobs.length === 0 ? (
          <div className="flex-1 border border-dashed border-slate-200 dark:border-slate-800/80 rounded-xl flex items-center justify-center p-6 text-center select-none min-h-[140px] max-h-[220px]">
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Drag jobs here
            </span>
          </div>
        ) : (
          jobs.map((job) => <JobCard key={job.id} job={job} />)
        )}
      </div>
    </div>
  );
}
