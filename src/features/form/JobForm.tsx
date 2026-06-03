import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { addApplication, updateApplication } from "@/store/jobsSlice";
import type { JobApplication } from "@/types";
import { Input } from "@/components/ui/input";

// Schema validation
const jobFormSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  role: z.string().min(1, "Role is required"),
  salaryRange: z.string().optional(),
  location: z.string().optional(),
  locationType: z.enum(["remote", "hybrid", "onsite"]),
  jobUrl: z.string().url("Must be a valid URL").or(z.literal("")),
  appliedDate: z.string().min(1, "Applied date is required"),
  phase: z.string().min(1, "Phase is required"),
  status: z.enum(["active", "offered", "rejected", "ghosted", "withdrawn"]),
  tagsString: z.string().optional(),
  notes: z.string().optional(),
});

type JobFormValues = z.infer<typeof jobFormSchema>;

interface JobFormProps {
  job?: JobApplication;
  onClose: () => void;
}

export default function JobForm({ job, onClose }: JobFormProps) {
  const dispatch = useAppDispatch();
  const phases = useAppSelector((state) => state.jobs.phases);

  // Initialize values
  const defaultValues: Partial<JobFormValues> = job
    ? {
        companyName: job.companyName,
        role: job.role,
        salaryRange: job.salaryRange || "",
        location: job.location || "",
        locationType: job.locationType,
        jobUrl: job.jobUrl || "",
        appliedDate: job.appliedDate,
        phase: job.phase,
        status: job.status,
        tagsString: job.tags.join(", "),
        notes: job.notes || "",
      }
    : {
        companyName: "",
        role: "",
        salaryRange: "",
        location: "",
        locationType: "remote",
        jobUrl: "",
        appliedDate: new Date().toISOString().split("T")[0],
        phase: "wishlist",
        status: "active",
        tagsString: "",
        notes: "",
      };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    defaultValues,
  });

  const onSubmit = (data: JobFormValues) => {
    const tags = data.tagsString
      ? data.tagsString
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const { tagsString, ...rest } = data;

    if (job) {
      dispatch(
        updateApplication({
          ...job,
          ...rest,
          tags,
        })
      );
    } else {
      dispatch(
        addApplication({
          ...rest,
          tags,
        })
      );
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
      {/* Company Name & Role */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Company Name *
          </label>
          <Input
            placeholder="Google, Stripe..."
            {...register("companyName")}
            aria-invalid={!!errors.companyName}
          />
          {errors.companyName && (
            <span className="text-[10px] text-rose-500 font-semibold mt-0.5">
              {errors.companyName.message}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Role / Title *
          </label>
          <Input
            placeholder="Frontend Developer..."
            {...register("role")}
            aria-invalid={!!errors.role}
          />
          {errors.role && (
            <span className="text-[10px] text-rose-500 font-semibold mt-0.5">
              {errors.role.message}
            </span>
          )}
        </div>
      </div>

      {/* Salary & Location */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Salary Range (Optional)
          </label>
          <Input
            placeholder="e.g. $120k - $150k"
            {...register("salaryRange")}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Location (Optional)
          </label>
          <Input
            placeholder="e.g. San Francisco, Remote"
            {...register("location")}
          />
        </div>
      </div>

      {/* Location Type & Applied Date */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Workplace Type
          </label>
          <select
            {...register("locationType")}
            className="h-8 w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent px-2.5 py-1 text-xs outline-none focus:ring-1 focus:ring-indigo-500 dark:bg-slate-950/30 text-slate-800 dark:text-slate-100"
          >
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">Onsite</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Applied Date *
          </label>
          <Input
            type="date"
            {...register("appliedDate")}
            aria-invalid={!!errors.appliedDate}
          />
          {errors.appliedDate && (
            <span className="text-[10px] text-rose-500 font-semibold mt-0.5">
              {errors.appliedDate.message}
            </span>
          )}
        </div>
      </div>

      {/* Pipeline Stage & Status */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Pipeline Stage
          </label>
          <select
            {...register("phase")}
            className="h-8 w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent px-2.5 py-1 text-xs outline-none focus:ring-1 focus:ring-indigo-500 dark:bg-slate-950/30 text-slate-800 dark:text-slate-100"
          >
            {phases.map((phase) => (
              <option key={phase.id} value={phase.id}>
                {phase.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Application Status
          </label>
          <select
            {...register("status")}
            className="h-8 w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent px-2.5 py-1 text-xs outline-none focus:ring-1 focus:ring-indigo-500 dark:bg-slate-950/30 text-slate-800 dark:text-slate-100"
          >
            <option value="active">Active</option>
            <option value="offered">Offered</option>
            <option value="rejected">Rejected</option>
            <option value="ghosted">Ghosted</option>
            <option value="withdrawn">Withdrawn</option>
          </select>
        </div>
      </div>

      {/* URL & Tags */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Job URL (Optional)
        </label>
        <Input
          placeholder="https://company.com/job-post"
          {...register("jobUrl")}
          aria-invalid={!!errors.jobUrl}
        />
        {errors.jobUrl && (
          <span className="text-[10px] text-rose-500 font-semibold mt-0.5">
            {errors.jobUrl.message}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Tags (Comma-separated, optional)
        </label>
        <Input
          placeholder="React, Remote, Referral..."
          {...register("tagsString")}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800/80 pt-4 mt-6">
        <button
          type="button"
          onClick={onClose}
          className="px-3.5 py-1.5 text-xs font-semibold border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-300 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-1.5 text-xs font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white rounded-lg shadow-md shadow-indigo-600/10 active:scale-95 transition-all"
        >
          {job ? "Save Changes" : "Create Application"}
        </button>
      </div>
    </form>
  );
}
