import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { MapPin, Calendar, CheckSquare, ExternalLink, ArrowRight } from "lucide-react";
import type { JobApplication } from "@/types";
import { useAppDispatch } from "@/hooks/store";
import { setActiveApplicationId } from "@/store/jobsSlice";

interface JobCardProps {
  job: JobApplication;
  isOverlay?: boolean;
}

export default function JobCard({ job, isOverlay = false }: JobCardProps) {
  const dispatch = useAppDispatch();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: job.id,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.3 : undefined,
  };

  // Generate a distinct and stable gradient based on company name
  const getGradient = (name: string) => {
    const gradients = [
      "from-pink-500 to-rose-500",
      "from-violet-500 to-purple-500",
      "from-blue-500 to-indigo-500",
      "from-cyan-500 to-teal-500",
      "from-emerald-500 to-green-500",
      "from-amber-500 to-orange-500",
      "from-fuchsia-500 to-pink-500",
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const idx = Math.abs(hash) % gradients.length;
    return gradients[idx];
  };

  // Format date relative to today
  const getDaysAgo = (dateStr: string) => {
    try {
      const applyDate = new Date(dateStr);
      const today = new Date();
      // Reset hours to compare dates
      applyDate.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);
      const diffTime = today.getTime() - applyDate.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < 0) return "Upcoming";
      if (diffDays === 0) return "Today";
      if (diffDays === 1) return "Yesterday";
      return `${diffDays} days ago`;
    } catch {
      return dateStr;
    }
  };

  // Calculate task completion percentage
  const totalTasks = job.tasks.length;
  const completedTasks = job.tasks.filter((t) => t.completed).length;
  const taskPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleOpenDetails = (e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch(setActiveApplicationId(job.id));
  };

  const cardContent = (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 flex flex-col gap-3 group/card select-none text-left cursor-grab active:cursor-grabbing">
      {/* Header: Company Initials & Company/Role Name */}
      <div className="flex items-start gap-3">
        <div className={`h-10 w-10 shrink-0 rounded-lg bg-gradient-to-tr ${getGradient(job.companyName)} flex items-center justify-center text-white font-bold text-sm tracking-wider shadow-sm`}>
          {job.companyName.substring(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 justify-between">
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider truncate">
              {job.companyName}
            </span>
            {job.jobUrl && (
              <a
                href={job.jobUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="opacity-0 group-hover/card:opacity-100 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all"
                title="View Job Posting"
              >
                <ExternalLink size={12} />
              </a>
            )}
          </div>
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 group-hover/card:text-indigo-600 dark:group-hover/card:text-indigo-400 truncate leading-snug">
            {job.role}
          </h4>
        </div>
      </div>

      {/* Salary & Location Info */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-500 dark:text-slate-400 text-xs">
        {job.salaryRange && (
          <span className="font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-1.5 py-0.5 rounded text-[10px]">
            {job.salaryRange}
          </span>
        )}
        {job.location && (
          <div className="flex items-center gap-1 text-[11px]">
            <MapPin size={12} className="text-slate-400" />
            <span className="truncate max-w-[140px]">{job.location}</span>
          </div>
        )}
      </div>

      {/* Tags list */}
      {job.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-0.5">
          {job.tags.slice(0, 3).map((tag, idx) => (
            <span
              key={idx}
              className="text-[9px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full"
            >
              {tag}
            </span>
          ))}
          {job.tags.length > 3 && (
            <span className="text-[9px] font-semibold text-slate-400 px-1">
              +{job.tags.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Task Checklist progress */}
      {totalTasks > 0 && (
        <div className="flex flex-col gap-1.5 mt-1">
          <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 font-medium">
            <span className="flex items-center gap-1">
              <CheckSquare size={10} />
              Tasks: {completedTasks}/{totalTasks}
            </span>
            <span>{taskPercentage}%</span>
          </div>
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 dark:bg-indigo-400 rounded-full transition-all duration-300"
              style={{ width: `${taskPercentage}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Footer: Date & Details Button */}
      <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-2.5 mt-1 text-[10px] text-slate-400 dark:text-slate-500">
        <div className="flex items-center gap-1">
          <Calendar size={11} />
          <span>{getDaysAgo(job.appliedDate)}</span>
        </div>
        <button
          onClick={handleOpenDetails}
          className="flex items-center gap-1 font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors"
        >
          <span>Details</span>
          <ArrowRight size={10} className="transform group-hover/card:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );

  if (isOverlay) {
    return <div className="w-[280px] rotate-2 shadow-lg shadow-black/10">{cardContent}</div>;
  }

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      {cardContent}
    </div>
  );
}
