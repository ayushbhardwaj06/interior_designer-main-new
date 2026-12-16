"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  PiArrowsClockwise,
  PiDotsSixVertical,
  PiMapPinLine,
  PiPhone,
  PiWarningCircle,
} from "react-icons/pi";

import { usePipelineLeads, useUpdateLeadStage } from "@/hooks/use-leads";
import { LEAD_STAGES, type LeadRow, type LeadStage } from "@/schemas/leadSchema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const STAGE_DOT: Record<LeadStage, string> = {
  New: "bg-brass",
  Called: "bg-sage",
  "Site Visit": "bg-sage-deep",
  Converted: "bg-[#128c4b]",
  Lost: "bg-destructive",
};

const receivedFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
});

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

type Columns = Record<LeadStage, LeadRow[]>;

function emptyColumns(): Columns {
  return { New: [], Called: [], "Site Visit": [], Converted: [], Lost: [] };
}

function toColumns(leads: LeadRow[]): Columns {
  const columns = emptyColumns();
  for (const lead of leads) columns[lead.stage].push(lead);
  return columns;
}

function leadKey(lead: Pick<LeadRow, "kind" | "id">) {
  return `${lead.kind}:${lead.id}`;
}

function findStage(columns: Columns, key: string): LeadStage | null {
  for (const stage of LEAD_STAGES) {
    if (columns[stage].some((lead) => leadKey(lead) === key)) return stage;
  }
  return null;
}

function LeadCardContent({ lead }: { lead: LeadRow }) {
  const updateStage = useUpdateLeadStage();

  return (
    <>
      <div className="flex items-start gap-2.5">
        <PiDotsSixVertical
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-muted-foreground/60"
        />
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sage/20 text-[0.65rem] font-semibold text-sage-deep"
        >
          {initials(lead.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">{lead.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {lead.location} · {receivedFormatter.format(new Date(lead.createdAt))}
          </p>
        </div>
      </div>

      <p className="mt-2.5 line-clamp-2 text-sm leading-5 text-ink-soft">
        {lead.subject}
      </p>

      {lead.categoryName ? (
        <p className="mt-1.5 text-xs text-muted-foreground">
          {lead.categoryName}
        </p>
      ) : null}

      <div className="mt-3 flex items-center gap-2">
        <a
          href={`tel:${lead.phoneNumber}`}
          className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-sage/15 px-2.5 py-1 text-xs font-medium text-sage-deep transition-colors hover:bg-sage/25"
          onClick={(event) => event.stopPropagation()}
          onPointerDown={(event) => event.stopPropagation()}
        >
          <PiPhone className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate tabular-nums">{lead.phoneNumber}</span>
        </a>
        <Badge
          variant={lead.kind === "Enquiry" ? "default" : "secondary"}
          className="ml-auto shrink-0"
        >
          {lead.kind}
        </Badge>
      </div>

      <div className="mt-2">
        <Select
          items={LEAD_STAGES.map((stage) => ({ value: stage, label: stage }))}
          value={lead.stage}
          onValueChange={(value) => {
            if (typeof value === "string" && value !== lead.stage) {
              updateStage.mutate({
                kind: lead.kind,
                id: lead.id,
                stage: value as LeadStage,
                previousStage: lead.stage,
              });
            }
          }}
        >
          <SelectTrigger
            size="sm"
            className="w-full touch-auto"
            aria-label={`Move ${lead.name} to stage`}
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.stopPropagation()}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LEAD_STAGES.map((stage) => (
              <SelectItem key={stage} value={stage}>
                {stage}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
}

function SortableLeadCard({ lead }: { lead: LeadRow }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: leadKey(lead) });

  return (
    <article
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
      }}
      className={cn(
        "touch-manipulation rounded-xl border border-ink/10 bg-white p-3.5 shadow-sm",
        isDragging ? "opacity-40" : "hover:shadow-md",
      )}
    >
      <LeadCardContent lead={lead} />
    </article>
  );
}

function LeadColumn({
  stage,
  leads,
  isOver,
}: {
  stage: LeadStage;
  leads: LeadRow[];
  isOver: boolean;
}) {
  const { setNodeRef } = useDroppable({ id: `column:${stage}` });

  return (
    <section
      ref={setNodeRef}
      aria-label={`${stage} leads`}
      className={cn(
        "flex min-h-[320px] w-[280px] shrink-0 flex-col rounded-2xl border bg-parchment/60 p-3 transition-colors lg:w-auto lg:min-w-0 lg:flex-1",
        isOver ? "border-brass bg-brass/10" : "border-ink/10",
      )}
    >
      <header className="flex items-center gap-2 px-1 pt-1 pb-3">
        <span
          aria-hidden="true"
          className={cn("size-2.5 rounded-full", STAGE_DOT[stage])}
        />
        <h2 className="text-sm font-semibold text-ink">{stage}</h2>
        <span className="ml-auto rounded-full bg-ink/5 px-2 py-0.5 text-xs font-medium text-muted-foreground">
          {leads.length}
        </span>
      </header>

      <SortableContext
        items={leads.map(leadKey)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-col gap-3">
          {leads.length === 0 ? (
            <p className="rounded-xl border border-dashed border-ink/15 px-3 py-6 text-center text-xs text-muted-foreground">
              No leads here
            </p>
          ) : (
            leads.map((lead) => (
              <SortableLeadCard key={leadKey(lead)} lead={lead} />
            ))
          )}
        </div>
      </SortableContext>
    </section>
  );
}

export default function PipelineBoard() {
  const { data, isPending, isError, isFetching, refetch } = usePipelineLeads();
  const updateStage = useUpdateLeadStage();
  const [columns, setColumns] = useState<Columns>(emptyColumns);
  const [activeLead, setActiveLead] = useState<LeadRow | null>(null);
  const [overStage, setOverStage] = useState<LeadStage | null>(null);

  const leads = useMemo(() => data ?? [], [data]);

  // Keep the board in sync with server data, except mid-drag (local moves
  // are already reflected and persisted on drop).
  useEffect(() => {
    if (!activeLead) setColumns(toColumns(leads));
  }, [leads, activeLead]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 6 },
    }),
  );

  function handleDragStart(event: DragStartEvent) {
    const key = String(event.active.id);
    const lead = leads.find((item) => leadKey(item) === key);
    setActiveLead(lead ?? null);
  }

  function handleDragOver(event: DragOverEvent) {
    const activeKey = String(event.active.id);
    const overId = event.over?.id ? String(event.over.id) : null;

    if (!overId) {
      setOverStage(null);
      return;
    }

    const targetStage = overId.startsWith("column:")
      ? (overId.slice("column:".length) as LeadStage)
      : findStage(columns, overId);

    setOverStage(targetStage);
    if (!targetStage) return;

    setColumns((current) => {
      const sourceStage = findStage(current, activeKey);
      if (!sourceStage) return current;

      const activeIndex = current[sourceStage].findIndex(
        (lead) => leadKey(lead) === activeKey,
      );
      if (activeIndex === -1) return current;

      const [moved] = current[sourceStage].splice(activeIndex, 1);
      const withMoved: LeadRow = { ...moved, stage: targetStage };

      if (sourceStage === targetStage) {
        const overIndex = current[targetStage].findIndex(
          (lead) => leadKey(lead) === overId,
        );
        current[targetStage].splice(
          overIndex === -1 ? current[targetStage].length : overIndex,
          0,
          withMoved,
        );
      } else {
        const overIndex = current[targetStage].findIndex(
          (lead) => leadKey(lead) === overId,
        );
        current[targetStage].splice(
          overIndex === -1 ? current[targetStage].length : overIndex,
          0,
          withMoved,
        );
      }

      return { ...current };
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const lead = activeLead;
    const finalStage = lead ? findStage(columns, leadKey(lead)) : null;
    setActiveLead(null);
    setOverStage(null);

    if (!lead || !finalStage) return;

    const serverLead = leads.find((item) => leadKey(item) === leadKey(lead));

    if (serverLead && serverLead.stage !== finalStage) {
      updateStage.mutate({
        kind: lead.kind,
        id: lead.id,
        stage: finalStage,
        previousStage: serverLead.stage,
      });
    }
  }

  function handleDragCancel() {
    setActiveLead(null);
    setOverStage(null);
    setColumns(toColumns(leads));
  }

  if (isPending) {
    return (
      <div className="flex gap-4 overflow-x-auto pb-2 lg:overflow-visible">
        {LEAD_STAGES.map((stage) => (
          <div
            key={stage}
            className="flex w-[280px] shrink-0 flex-col gap-3 rounded-2xl border border-ink/10 bg-parchment/60 p-3 lg:w-auto lg:min-w-0 lg:flex-1"
          >
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-parchment/60 px-6 py-14 text-center">
        <span className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <PiWarningCircle className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-medium text-ink">Couldn&apos;t load the pipeline</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Something went wrong while loading leads.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          Try again
        </Button>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Drag a card to move it, or use its stage dropdown.{" "}
            <span className="font-medium text-ink">{leads.length}</span> leads
            in the pipeline.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            aria-label="Refresh pipeline"
          >
            <PiArrowsClockwise
              aria-hidden="true"
              className={cn(isFetching && "animate-spin")}
            />
            Refresh
          </Button>
        </div>

        <div className="flex items-start gap-4 overflow-x-auto pb-4 lg:overflow-visible">
          {LEAD_STAGES.map((stage) => (
            <LeadColumn
              key={stage}
              stage={stage}
              leads={columns[stage]}
              isOver={overStage === stage}
            />
          ))}
        </div>

        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <PiMapPinLine aria-hidden="true" className="size-3.5 text-brass" />
          Leads come from the website Contact form and product/category
          enquiries — move each one along as you work it.
        </p>
      </div>

      <DragOverlay>
        {activeLead ? (
          <article className="w-[276px] rotate-2 cursor-grabbing rounded-xl border border-brass/50 bg-white p-3.5 shadow-2xl">
            <LeadCardContent lead={activeLead} />
          </article>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
