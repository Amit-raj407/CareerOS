import { NavLink } from "react-router-dom";
import { LayoutGrid, BarChart3, Table, Calendar, Briefcase, Sparkles } from "lucide-react";

export default function Sidebar() {
  const menuItems = [
    { to: "/board", label: "Kanban Board", icon: LayoutGrid },
    { to: "/dashboard", label: "Analytics", icon: BarChart3 },
    { to: "/table", label: "Spreadsheet", icon: Table },
    { to: "/calendar", label: "Calendar", icon: Calendar },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-300 h-screen flex flex-col justify-between p-5 z-20 shrink-0">
      <div className="flex flex-col gap-8">
        {/* Brand Logo */}
        <div className="flex items-center gap-3 px-2">
          <div className="p-2.5 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-xl shadow-lg shadow-indigo-500/20 text-white flex items-center justify-center">
            <Briefcase size={20} className="animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-1.5">
              Career <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">OS</span>
            </h1>
            <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">Developer Edition</span>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex flex-col gap-1.5">
          <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase px-2 mb-2">Trackers</span>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group ${
                    isActive
                      ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-indigo-600/10"
                      : "hover:bg-slate-800/60 hover:text-slate-100"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={18}
                      className={`transition-colors duration-200 ${
                        isActive ? "text-white" : "text-slate-400 group-hover:text-slate-200"
                      }`}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Decorative footer/card */}
      <div className="bg-gradient-to-br from-indigo-950/40 to-slate-900 border border-slate-800/80 rounded-2xl p-4 flex flex-col gap-3 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-3 text-indigo-500/10 pointer-events-none">
          <Sparkles size={50} />
        </div>
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Career Status</span>
        </div>
        <p className="text-xs text-slate-300 font-medium leading-relaxed">
          Keep applying and iterating. Landing the perfect role is a numbers and skills game.
        </p>
        <div className="text-[10px] text-slate-500 font-mono mt-1">
          v1.0.0
        </div>
      </div>
    </aside>
  );
}