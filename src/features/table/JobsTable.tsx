import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { setActiveApplicationId } from "@/store/jobsSlice";
import { useGetApplicationsQuery, useDeleteApplicationMutation } from "@/store/api";
import { ArrowUpDown, ExternalLink, MapPin, Eye, Trash2 } from "lucide-react";

type SortField = "companyName" | "role" | "appliedDate" | "salaryRange" | "phase" | "status";
type SortOrder = "asc" | "desc";

export default function JobsTable() {
  const dispatch = useAppDispatch();

  const { data: applications = [], isLoading, isError, refetch } = useGetApplicationsQuery();
  const [deleteApplication] = useDeleteApplicationMutation();
  const searchQuery = useAppSelector((state) => state.jobs.searchQuery).toLowerCase();
  const filters = useAppSelector((state) => state.jobs.filters);

  // Sorting state
  const [sortField, setSortField] = useState<SortField>("appliedDate");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");

  // Filtering logic
  const filteredJobs = applications.filter((job) => {
    const matchesSearch =
      job.companyName.toLowerCase().includes(searchQuery) ||
      job.role.toLowerCase().includes(searchQuery) ||
      job.tags.some((t) => t.toLowerCase().includes(searchQuery));

    const matchesLocation =
      filters.locationType === "all" || job.locationType === filters.locationType;

    const matchesStatus =
      filters.status === "all" ||
      (filters.status === "active" ? job.status === "active" : job.status === filters.status);

    return matchesSearch && matchesLocation && matchesStatus;
  });

  // Sorting logic
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  const sortedJobs = [...filteredJobs].sort((a, b) => {
    let valA = a[sortField] || "";
    let valB = b[sortField] || "";

    if (sortField === "appliedDate") {
      return sortOrder === "asc"
        ? new Date(valA).getTime() - new Date(valB).getTime()
        : new Date(valB).getTime() - new Date(valA).getTime();
    }

    // Standard string comparison
    valA = valA.toString().toLowerCase();
    valB = valB.toString().toLowerCase();

    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "offered":
        return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-250";
      case "rejected":
        return "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 border-rose-250";
      case "ghosted":
        return "bg-slate-100 text-slate-650 dark:bg-slate-800 dark:text-slate-400 border-slate-350";
      default:
        return "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border-blue-250";
    }
  };

  const getPhaseStyle = (phase: string) => {
    switch (phase) {
      case "wishlist": return "bg-blue-50/50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 border-blue-100/50";
      case "applied": return "bg-amber-50/50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border-amber-100/50";
      case "phone": return "bg-purple-50/50 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400 border-purple-100/50";
      case "interview": return "bg-indigo-50/50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400 border-indigo-100/50";
      case "offer": return "bg-emerald-50/50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-100/50";
      default: return "bg-rose-50/50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 border-rose-100/50";
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden text-left">
      {isLoading && (
        <div className="flex items-center justify-center h-40 text-slate-400 text-sm">Loading applications...</div>
      )}
      {isError && (
        <div className="flex flex-col items-center justify-center h-40 gap-3">
          <p className="text-sm text-rose-500">Failed to load. Is the backend running?</p>
          <button onClick={refetch} className="text-xs text-indigo-600 dark:text-indigo-400 underline">Retry</button>
        </div>
      )}
      {!isLoading && !isError && (
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950/40 border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-550 uppercase font-semibold select-none">
              <th className="px-5 py-3.5">
                <button onClick={() => handleSort("companyName")} className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 font-bold">
                  <span>Company</span>
                  <ArrowUpDown size={12} />
                </button>
              </th>
              <th className="px-5 py-3.5">
                <button onClick={() => handleSort("role")} className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 font-bold">
                  <span>Role</span>
                  <ArrowUpDown size={12} />
                </button>
              </th>
              <th className="px-5 py-3.5">
                <button onClick={() => handleSort("salaryRange")} className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 font-bold">
                  <span>Salary Range</span>
                  <ArrowUpDown size={12} />
                </button>
              </th>
              <th className="px-5 py-3.5">Workplace</th>
              <th className="px-5 py-3.5">
                <button onClick={() => handleSort("appliedDate")} className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 font-bold">
                  <span>Applied Date</span>
                  <ArrowUpDown size={12} />
                </button>
              </th>
              <th className="px-5 py-3.5">
                <button onClick={() => handleSort("phase")} className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 font-bold">
                  <span>Phase</span>
                  <ArrowUpDown size={12} />
                </button>
              </th>
              <th className="px-5 py-3.5">
                <button onClick={() => handleSort("status")} className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200 font-bold">
                  <span>Status</span>
                  <ArrowUpDown size={12} />
                </button>
              </th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-150 dark:divide-slate-800 text-slate-700 dark:text-slate-350">
            {sortedJobs.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-10 text-slate-400 font-medium bg-slate-50/20 dark:bg-slate-950/5">
                  No matching job applications found.
                </td>
              </tr>
            ) : (
              sortedJobs.map((job) => (
                <tr
                  key={job.id}
                  onClick={() => dispatch(setActiveApplicationId(job.id))}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-950/20 cursor-pointer transition-colors"
                >
                  {/* Company */}
                  <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">
                    <div className="flex items-center gap-2">
                      <span>{job.companyName}</span>
                      {job.jobUrl && (
                        <a
                          href={job.jobUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                          title="Open job link"
                        >
                          <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  </td>
                  {/* Role */}
                  <td className="px-5 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                    {job.role}
                  </td>
                  {/* Salary */}
                  <td className="px-5 py-3.5 font-medium text-slate-600 dark:text-slate-400">
                    {job.salaryRange || "—"}
                  </td>
                  {/* Workplace */}
                  <td className="px-5 py-3.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-1">
                      <MapPin size={12} className="text-slate-400" />
                      <span className="capitalize">{job.locationType}</span>
                    </div>
                  </td>
                  {/* Applied Date */}
                  <td className="px-5 py-3.5 font-medium text-slate-600 dark:text-slate-400">
                    {formatDate(job.appliedDate)}
                  </td>
                  {/* Phase */}
                  <td className="px-5 py-3.5">
                    <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wide ${getPhaseStyle(job.phase)}`}>
                      {job.phase}
                    </span>
                  </td>
                  {/* Status */}
                  <td className="px-5 py-3.5">
                    <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wide ${getStatusStyle(job.status)}`}>
                      {job.status}
                    </span>
                  </td>
                  {/* Actions */}
                  <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => dispatch(setActiveApplicationId(job.id))}
                        className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-850 dark:hover:text-slate-200 transition-colors"
                        title="View Details"
                      >
                        <Eye size={13} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete application for ${job.companyName}?`)) {
                            deleteApplication(job.id);
                          }
                        }}
                        className="p-1.5 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 transition-colors"
                        title="Delete Job"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}
