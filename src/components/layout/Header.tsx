import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Search, Plus, Sun, Moon, RefreshCw, Trash2 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { setSearchQuery, setFilters, toggleTheme, resetToMockData, clearAllData } from "@/store/jobsSlice";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import JobForm from "@/features/form/JobForm";

export default function Header() {
  const location = useLocation();
  const dispatch = useAppDispatch();
  
  // Select state
  const searchQuery = useAppSelector((state) => state.jobs.searchQuery);
  const filters = useAppSelector((state) => state.jobs.filters);
  const theme = useAppSelector((state) => state.jobs.theme);
  const applications = useAppSelector((state) => state.jobs.applications);

  const [isAddOpen, setIsAddOpen] = useState(false);

  // Sync theme to root class list
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  // Determine page title based on path
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes("/dashboard")) return "Analytics Dashboard";
    if (path.includes("/table")) return "Spreadsheet List";
    if (path.includes("/calendar")) return "Interview Calendar";
    return "Job Application Board";
  };

  // Derive stats
  const totalApps = applications.length;
  const activeApps = applications.filter(a => a.status === "active").length;
  const offers = applications.filter(a => a.status === "offered").length;
  const interviewsCount = applications.reduce((sum, app) => 
    sum + app.interviews.filter(i => !i.completed).length, 0
  );

  return (
    <header className="h-18 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-10 transition-colors duration-200">
      {/* Title & Stats */}
      <div className="flex items-center gap-6">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white leading-none tracking-tight">
            {getPageTitle()}
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">
            Keep track of your path to the next big role.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="hidden lg:flex items-center gap-4 border-l border-slate-200 dark:border-slate-800 pl-6 text-xs">
          <div className="flex flex-col">
            <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider text-[9px]">Total</span>
            <span className="text-slate-700 dark:text-slate-200 font-bold">{totalApps}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider text-[9px]">Active</span>
            <span className="text-indigo-600 dark:text-indigo-400 font-bold">{activeApps}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider text-[9px]">Interviews</span>
            <span className="text-violet-600 dark:text-violet-400 font-bold">{interviewsCount}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider text-[9px]">Offers</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">{offers}</span>
          </div>
        </div>
      </div>

      {/* Actions (Search, Filters, Theme, Add) */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative w-44 md:w-56">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search company or role..."
            value={searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            className="w-full pl-9 pr-4 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent transition-all"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 border-r border-slate-200 dark:border-slate-800 pr-3">
          {/* Location Type Filter */}
          <select
            value={filters.locationType}
            onChange={(e) => dispatch(setFilters({ locationType: e.target.value }))}
            className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-[11px] text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">All Locations</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">Onsite</option>
          </select>

          {/* Status Filter */}
          <select
            value={filters.status}
            onChange={(e) => dispatch(setFilters({ status: e.target.value }))}
            className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-[11px] text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="offered">Offered</option>
            <option value="rejected">Rejected</option>
            <option value="ghosted">Ghosted</option>
            <option value="withdrawn">Withdrawn</option>
          </select>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={() => dispatch(toggleTheme())}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"
          title="Toggle Theme"
        >
          {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        {/* Reset Demo Data / Clear */}
        <div className="flex gap-1 border-r border-slate-200 dark:border-slate-800 pr-3">
          <button
            onClick={() => {
              if (confirm("Reset tracking data back to pre-populated mock jobs?")) {
                dispatch(resetToMockData());
              }
            }}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 transition-colors"
            title="Reload Demo Mock Data"
          >
            <RefreshCw size={15} />
          </button>
          <button
            onClick={() => {
              if (confirm("Are you sure you want to clear ALL applications? This action cannot be undone.")) {
                dispatch(clearAllData());
              }
            }}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-rose-600 transition-colors"
            title="Clear All Applications"
          >
            <Trash2 size={15} />
          </button>
        </div>

        {/* Add Button */}
        <button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-medium text-xs shadow-md shadow-indigo-600/10 active:scale-95 transition-all duration-150"
        >
          <Plus size={14} />
          <span>Add Job</span>
        </button>
      </div>

      {/* Add application Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[480px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 p-0 overflow-hidden">
          <DialogHeader className="p-6 pb-2">
            <DialogTitle className="text-lg font-bold">Add Job Application</DialogTitle>
          </DialogHeader>
          <div className="px-6 pb-6">
            <JobForm onClose={() => setIsAddOpen(false)} />
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}
