import { useState } from "react";
import { DndContext, DragOverlay, useSensor, useSensors, PointerSensor, TouchSensor } from "@dnd-kit/core";
import type { DragStartEvent, DragEndEvent } from "@dnd-kit/core";
import { useAppSelector } from "@/hooks/store";
import { useGetApplicationsQuery, useMoveApplicationPhaseMutation } from "@/store/api";
import Column from "./Column";
import JobCard from "./JobCard";

export default function KanbanBoard() {
  const phases = useAppSelector((state) => state.jobs.phases);
  const searchQuery = useAppSelector((state) => state.jobs.searchQuery).toLowerCase();
  const filters = useAppSelector((state) => state.jobs.filters);

  const { data: applications = [], isLoading, isError, refetch } = useGetApplicationsQuery();
  const [moveApplicationPhase] = useMoveApplicationPhaseMutation();

  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  );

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

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (over && active.id !== over.id) {
      moveApplicationPhase({ id: active.id as string, destinationPhase: over.id as string });
    }
  };

  const activeJob = activeId ? applications.find((app) => app.id === activeId) : null;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400 text-sm">
        Loading applications...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <p className="text-sm text-rose-500">Failed to load applications. Is the backend running?</p>
        <button
          onClick={refetch}
          className="text-xs text-indigo-600 dark:text-indigo-400 underline"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex gap-5 pb-4 overflow-x-auto min-h-[calc(100vh-10rem)] items-start pr-4 scrollbar-thin">
        {phases.map((phase) => {
          const phaseJobs = filteredJobs.filter((job) => job.phase === phase.id);
          return <Column key={phase.id} phase={phase} jobs={phaseJobs} />;
        })}
      </div>

      <DragOverlay>
        {activeJob ? <JobCard job={activeJob} isOverlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
