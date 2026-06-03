import { useState } from "react";
import { DndContext, DragOverlay, useSensor, useSensors, PointerSensor, TouchSensor } from "@dnd-kit/core";
import type { DragStartEvent, DragEndEvent } from "@dnd-kit/core";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { moveApplication } from "@/store/jobsSlice";
import Column from "./Column";
import JobCard from "./JobCard";

export default function KanbanBoard() {
  const dispatch = useAppDispatch();
  const phases = useAppSelector((state) => state.jobs.phases);
  const applications = useAppSelector((state) => state.jobs.applications);
  const searchQuery = useAppSelector((state) => state.jobs.searchQuery).toLowerCase();
  const filters = useAppSelector((state) => state.jobs.filters);

  // Track active dragging card ID
  const [activeId, setActiveId] = useState<string | null>(null);

  // Configure sensors for touch and mouse support
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require moving mouse 8px to start drag (allows clicking without accidental drags)
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200, // Require holding 200ms for touch screens
        tolerance: 5,
      },
    })
  );

  // Filter applications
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
      const jobId = active.id as string;
      const destinationPhase = over.id as string;
      
      dispatch(moveApplication({ applicationId: jobId, destinationPhase }));
    }
  };

  const activeJob = activeId ? applications.find((app) => app.id === activeId) : null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-5 pb-4 overflow-x-auto min-h-[calc(100vh-10rem)] items-start pr-4 scrollbar-thin">
        {phases.map((phase) => {
          const phaseJobs = filteredJobs.filter((job) => job.phase === phase.id);
          return (
            <Column
              key={phase.id}
              phase={phase}
              jobs={phaseJobs}
            />
          );
        })}
      </div>

      <DragOverlay>
        {activeJob ? <JobCard job={activeJob} isOverlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
