import { useState } from "react";
import { useAppDispatch } from "@/hooks/store";
import { setActiveApplicationId } from "@/store/jobsSlice";
import { useGetApplicationsQuery } from "@/store/api";
import { ChevronLeft, ChevronRight, Video, Phone, Users, Clock, AlertCircle } from "lucide-react";

export default function JobsCalendar() {
  const dispatch = useAppDispatch();
  const { data: applications = [] } = useGetApplicationsQuery();

  // Calendar navigation state
  const [currentDate, setCurrentDate] = useState(new Date());

  // Extract all interviews across all applications
  const allInterviews = applications.reduce((acc, app) => {
    app.interviews.forEach((interview) => {
      acc.push({
        ...interview,
        applicationId: app.id,
        companyName: app.companyName,
        role: app.role,
      });
    });
    return acc;
  }, [] as any[]);

  // Get calendar parameters
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 (Sun) to 6 (Sat)
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Create calendar cells array
  const cells: (Date | null)[] = [];
  
  // Pad beginning cells
  for (let i = 0; i < firstDayOfMonth; i++) {
    cells.push(null);
  }

  // Add month days
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(year, month, day));
  }

  // Navigation handlers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const getMonthName = () => {
    return currentDate.toLocaleString(undefined, { month: "long", year: "numeric" });
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isSameDay = (date1: Date, date2: Date) => {
    return (
      date1.getDate() === date2.getDate() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getFullYear() === date2.getFullYear()
    );
  };

  const getInterviewIcon = (type: string) => {
    switch (type) {
      case "video": return <Video size={10} />;
      case "phone": return <Phone size={10} />;
      default: return <Clock size={10} />;
    }
  };

  // Group upcoming interviews for sidebar list
  const upcomingInterviews = allInterviews
    .filter((int) => new Date(int.date).getTime() >= Date.now())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  return (
    <div className="grid gap-6 lg:grid-cols-4 text-left h-full">
      {/* Calendar Grid Container */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs lg:col-span-3 flex flex-col h-full">
        {/* Navigation Header */}
        <div className="flex items-center justify-between mb-5 select-none">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
            {getMonthName()}
          </h3>
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-[10px] font-bold text-slate-500 uppercase tracking-wider"
            >
              Today
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-2 mb-2 text-center text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>

        {/* Month Cells Grid */}
        <div className="grid grid-cols-7 gap-2 flex-1 min-h-[350px]">
          {cells.map((cell, idx) => {
            if (!cell) {
              return (
                <div
                  key={`empty-${idx}`}
                  className="bg-slate-50/30 dark:bg-slate-950/5 rounded-xl border border-transparent"
                />
              );
            }

            // Find interviews matching this cell date
            const dayInterviews = allInterviews.filter((int) =>
              isSameDay(new Date(int.date), cell)
            );

            return (
              <div
                key={`day-${cell.getTime()}`}
                className={`rounded-xl border p-2 flex flex-col justify-between min-h-[72px] transition-all overflow-hidden ${
                  isToday(cell)
                    ? "border-indigo-500 dark:border-indigo-400 bg-indigo-50/10"
                    : "border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-950/20"
                }`}
              >
                {/* Day number */}
                <span
                  className={`text-[10px] font-bold leading-none self-start ${
                    isToday(cell)
                      ? "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-1.5 py-0.5 rounded-md"
                      : "text-slate-450 dark:text-slate-500"
                  }`}
                >
                  {cell.getDate()}
                </span>

                {/* Interviews log container */}
                <div className="flex-1 flex flex-col gap-1 mt-1.5 overflow-hidden">
                  {dayInterviews.map((int) => (
                    <button
                      key={int.id}
                      onClick={() => dispatch(setActiveApplicationId(int.applicationId))}
                      className="w-full text-left truncate px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/30 text-[9px] font-bold text-indigo-700 dark:text-indigo-400 hover:border-indigo-300 transition-colors flex items-center gap-1"
                      title={`${int.companyName} - ${int.title}`}
                    >
                      {getInterviewIcon(int.type)}
                      <span className="truncate">{int.companyName}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sidebar agenda section */}
      <div className="flex flex-col gap-5">
        {/* Next Interview countdown/agenda */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Agenda Overview</h4>
          
          {upcomingInterviews.length === 0 ? (
            <div className="text-center py-6 text-slate-455 text-xs">
              <AlertCircle size={18} className="mx-auto mb-2 text-slate-350" />
              <p>No upcoming interviews scheduled.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingInterviews.map((int) => (
                <div
                  key={int.id}
                  onClick={() => dispatch(setActiveApplicationId(int.applicationId))}
                  className="p-3 border border-slate-100 dark:border-slate-800/80 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-950/30 cursor-pointer transition-colors text-xs flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-805 dark:text-slate-100">{int.companyName}</span>
                    <span className="text-[9px] font-semibold text-slate-400 uppercase">{int.type}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">{int.role}</span>
                  
                  <div className="flex items-center gap-1.5 mt-1.5 text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">
                    <Clock size={11} />
                    <span>
                      {new Date(int.date).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick prep rules card */}
        <div className="bg-gradient-to-br from-indigo-950/35 to-slate-900 border border-indigo-900/30 rounded-2xl p-5 text-xs text-indigo-200/90 leading-relaxed shadow-sm">
          <h5 className="font-bold text-white mb-2 flex items-center gap-1.5">
            <Users size={14} className="text-indigo-400" />
            <span>Interview Prep Rule</span>
          </h5>
          <p>
            Always research the interviewer, prepare 3 specific questions about their team architecture, and review the core coding concepts beforehand.
          </p>
        </div>
      </div>
    </div>
  );
}
