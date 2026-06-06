import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, PieChart, Pie, AreaChart, Area, CartesianGrid } from "recharts";
import { useGetApplicationsQuery } from "@/store/api";
import { Briefcase, CheckCircle, TrendingUp, HelpCircle } from "lucide-react";

export default function AnalyticsDashboard() {
  const { data: applications = [], isLoading } = useGetApplicationsQuery();

  // Derive metrics
  const total = applications.length;
  const active = applications.filter((a) => a.status === "active").length;
  const offers = applications.filter((a) => a.status === "offered").length;

  // Response Rate Calculation
  // Out of non-wishlist jobs, how many reached phone screen, interview, offer, or were rejected (meaning they responded)?
  const trackableApps = applications.filter((a) => a.phase !== "wishlist");
  const respondedApps = trackableApps.filter(
    (a) => a.phase === "phone" || a.phase === "interview" || a.phase === "offer" || a.status === "rejected"
  );
  const responseRate = trackableApps.length > 0
    ? Math.round((respondedApps.length / trackableApps.length) * 100)
    : 0;

  // 1. Funnel Data
  const funnelData = [
    { name: "Wishlist", count: applications.filter((a) => a.phase === "wishlist").length, color: "#3b82f6" },
    { name: "Applied", count: applications.filter((a) => a.phase === "applied").length, color: "#f59e0b" },
    { name: "Phone Screen", count: applications.filter((a) => a.phase === "phone").length, color: "#a855f7" },
    { name: "Interviewing", count: applications.filter((a) => a.phase === "interview").length, color: "#6366f1" },
    { name: "Offers", count: applications.filter((a) => a.phase === "offer").length, color: "#10b981" },
  ];

  // 2. Workplace Type Data (Pie Chart)
  const remoteCount = applications.filter((a) => a.locationType === "remote").length;
  const hybridCount = applications.filter((a) => a.locationType === "hybrid").length;
  const onsiteCount = applications.filter((a) => a.locationType === "onsite").length;

  const workplaceData = [
    { name: "Remote", value: remoteCount, color: "#06b6d4" },
    { name: "Hybrid", value: hybridCount, color: "#6366f1" },
    { name: "Onsite", value: onsiteCount, color: "#ec4899" },
  ].filter((d) => d.value > 0);

  // 3. Application Timeline Data
  // Group by date and sort chronologically
  const timelineMap: { [key: string]: number } = {};
  applications.forEach((app) => {
    if (app.appliedDate) {
      timelineMap[app.appliedDate] = (timelineMap[app.appliedDate] || 0) + 1;
    }
  });

  const timelineData = Object.keys(timelineMap)
    .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
    .map((date) => ({
      date: new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      applications: timelineMap[date],
    }))
    .slice(-10); // Show last 10 active days

  if (isLoading) {
    return <div className="flex items-center justify-center h-64 text-slate-400 text-sm">Loading analytics...</div>;
  }

  return (
    <div className="space-y-6 text-left">
      {/* KPI Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* KPI 1 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Applications</span>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mt-1">{total}</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Across all pipeline phases</p>
          </div>
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <Briefcase size={22} />
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Active Pipeline</span>
            <h3 className="text-2xl font-bold text-slate-850 dark:text-white mt-1">{active}</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Excludes offers/rejections</p>
          </div>
          <div className="p-3 bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 rounded-xl">
            <TrendingUp size={22} />
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Response Rate</span>
            <h3 className="text-2xl font-bold text-slate-850 dark:text-white mt-1">{responseRate}%</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Ratio of interviews/leads</p>
          </div>
          <div className="p-3 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 rounded-xl">
            <HelpCircle size={22} />
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Offers Secured</span>
            <h3 className="text-2xl font-bold text-slate-850 dark:text-white mt-1">{offers}</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Target goal achieved</p>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <CheckCircle size={22} />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Chart 1: Funnel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs lg:col-span-2">
          <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4 uppercase tracking-wider">Pipeline Funnel Distribution</h4>
          <div className="h-64 w-full">
            {total === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">No application data yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnelData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ background: "#1e293b", border: "none", borderRadius: "8px", color: "#fff", fontSize: "11px" }}
                    cursor={{ fill: "rgba(99, 102, 241, 0.05)" }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={45}>
                    {funnelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 2: Workplace Type */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4 uppercase tracking-wider">Workplace Type</h4>
          <div className="h-64 w-full flex items-center justify-center relative">
            {workplaceData.length === 0 ? (
              <div className="text-xs text-slate-400">No workplace types assigned.</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={workplaceData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {workplaceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "#1e293b", border: "none", borderRadius: "8px", color: "#fff", fontSize: "11px" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center text legend */}
                <div className="absolute flex flex-col items-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Total</span>
                  <span className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
                    {remoteCount + hybridCount + onsiteCount}
                  </span>
                </div>
              </>
            )}
          </div>
          {/* Legend labels */}
          {workplaceData.length > 0 && (
            <div className="flex items-center justify-center gap-4 text-[10px] font-bold text-slate-500 mt-2">
              {workplaceData.map((item) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }}></span>
                  <span>{item.name} ({item.value})</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chart 3: Timeline Area Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs lg:col-span-3">
          <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4 uppercase tracking-wider">Application Trend (Last 10 active days)</h4>
          <div className="h-64 w-full">
            {timelineData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">No application timelines logged.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800/55" />
                  <XAxis dataKey="date" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ background: "#1e293b", border: "none", borderRadius: "8px", color: "#fff", fontSize: "11px" }}
                  />
                  <Area type="monotone" dataKey="applications" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorApps)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
