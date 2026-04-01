"use client";

import {
  DndContext,
  closestCenter,
  useSensor,
  useSensors,
  PointerSensor,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from "@dnd-kit/core";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";
import AddJobForm from "./AddJobForm";
import AnalyticsCharts from "./AnalyticsCharts";

/* ---------------- TYPES ---------------- */

type Job = {
  _id: string;
  title: string;
  company: string;
  status: "applied" | "interview" | "offer" | "rejected";
  contactEmail?: string;
  contactPhone?: string; // ✅ REQUIRED
  appliedDate?: string;
};

const columns: Job["status"][] = [
  "applied",
  "interview",
  "offer",
  "rejected",
];

/* ---------------- COLORS ---------------- */

const columnColors = {
  applied: "bg-blue-100 border-blue-300",
  interview: "bg-amber-100 border-amber-300",
  offer: "bg-emerald-100 border-emerald-300",
  rejected: "bg-rose-100 border-rose-300",
};

const accent = {
  applied: "border-l-blue-600",
  interview: "border-l-amber-600",
  offer: "border-l-emerald-600",
  rejected: "border-l-rose-600",
};

const badge = {
  applied: "bg-blue-200 text-blue-900",
  interview: "bg-amber-200 text-amber-900",
  offer: "bg-emerald-200 text-emerald-900",
  rejected: "bg-rose-200 text-rose-900",
};

/* ---------------- MAIN ---------------- */

export default function KanbanBoard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [showForm, setShowForm] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor));

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/jobs");
      const data: Job[] = await res.json();
      setJobs(data);
    })();
  }, []);

  /* -------- STATS -------- */

  const total = jobs.length;
  const interview = jobs.filter(j => j.status === "interview").length;
  const offer = jobs.filter(j => j.status === "offer").length;
  const rejected = jobs.filter(j => j.status === "rejected").length;
  const successRate = total ? ((offer / total) * 100).toFixed(1) : "0";

  /* -------- DRAG -------- */

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const jobId = active.id as string;
    const newStatus = over.id as Job["status"];

    setJobs(prev =>
      prev.map(j =>
        j._id === jobId ? { ...j, status: newStatus } : j
      )
    );

    await fetch(`/api/jobs/${jobId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
  };

  const grouped = {
    applied: jobs.filter(j => j.status === "applied"),
    interview: jobs.filter(j => j.status === "interview"),
    offer: jobs.filter(j => j.status === "offer"),
    rejected: jobs.filter(j => j.status === "rejected"),
  };

  /* -------- UI -------- */

  return (
    <div className="min-h-screen bg-slate-200 p-6">

      {/* HEADER */}
      <div className="mb-10 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Dashboard
          </h1>
          <p className="text-sm text-gray-600">
            Track your job applications efficiently
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-700 text-white px-5 py-2 rounded-lg shadow-md hover:bg-blue-800 transition"
        >
          + Add Job
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
        <Stat title="Total" value={total} />
        <Stat title="Interviews" value={interview} color="amber" />
        <Stat title="Offers" value={offer} color="emerald" />
        <Stat title="Rejected" value={rejected} color="rose" />
        <Stat title="Success %" value={`${successRate}%`} color="blue" />
      </div>

      {/* CHART */}
      <div className="mb-10 bg-white p-6 rounded-2xl shadow-md border">
        <AnalyticsCharts jobs={jobs} />
      </div>

      {/* MODAL */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-lg relative">
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-3 right-3 text-gray-400"
            >
              ✕
            </button>

            <AddJobForm
              onSuccess={async () => {
                const res = await fetch("/api/jobs");
                const data: Job[] = await res.json();
                setJobs(data);
                setShowForm(false);
              }}
            />
          </div>
        </div>
      )}

      {/* BOARD */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {columns.map(col => (
            <Column
              key={col}
              id={col}
              title={col}
              count={grouped[col].length}
              color={columnColors[col]}
            >
              {grouped[col].map(job => (
                <Card key={job._id} job={job} setJobs={setJobs} />
              ))}
            </Column>
          ))}
        </div>
      </DndContext>
    </div>
  );
}

/* ---------------- COMPONENTS ---------------- */

function Stat({
  title,
  value,
  color,
}: {
  title: string;
  value: string | number;
  color?: "blue" | "emerald" | "rose" | "amber";
}) {
  const styles = {
    blue: "bg-blue-200 text-blue-900",
    emerald: "bg-emerald-200 text-emerald-900",
    rose: "bg-rose-200 text-rose-900",
    amber: "bg-amber-200 text-amber-900",
  };

  return (
    <div className={`p-4 rounded-xl border shadow-md ${color ? styles[color] : "bg-white"}`}>
      <p className="text-xs">{title}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
}

function Column({
  id,
  title,
  count,
  children,
  color,
}: {
  id: string;
  title: string;
  count: number;
  children: React.ReactNode;
  color: string;
}) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div ref={setNodeRef} className={`${color} rounded-2xl p-4 border shadow-sm`}>
      <div className="flex justify-between items-center mb-4">
        <h2 className="capitalize font-semibold text-gray-900">
          {title}
        </h2>
        <span className="text-xs bg-white px-2 py-1 rounded-full border">
          {count}
        </span>
      </div>

      <div className="space-y-3">{children}</div>
    </div>
  );
}



function Card({
  job,
  setJobs,
}: {
  job: Job;
  setJobs: React.Dispatch<React.SetStateAction<Job[]>>;
}) {
  const router = useRouter();

  const { attributes, listeners, setNodeRef, transform } =
    useDraggable({ id: job._id });

  const style = {
    transform: transform
      ? `translate(${transform.x}px, ${transform.y}px)`
      : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white border-l-4 p-4 rounded-xl shadow-md hover:shadow-xl transition ${accent[job.status]}`}
    >

      {/* 🔥 DRAG HANDLE (ONLY THIS PART DRAGS) */}
      <div
        {...listeners}
        {...attributes}
        onClick={(e) => e.stopPropagation()}
        className="flex justify-between items-center mb-2 cursor-grab text-gray-400 text-xs"
      >
        <span>☰ Drag</span>
      </div>

      {/* 🔥 CLICKABLE CONTENT */}
      <div
        onClick={() => router.push(`/jobs/${job._id}`)}
        className="cursor-pointer space-y-1"
      >
        <p><b>Job Title:</b> {job.title}</p>
        <p><b>Company:</b> {job.company}</p>
        <p><b>Email:</b> {job.contactEmail || "Not provided"}</p>
        <p><b>Phone:</b> {job.contactPhone || "Not provided"}</p>
        <p>
          <b>Date:</b>{" "}
          {job.appliedDate
            ? new Date(job.appliedDate).toLocaleDateString()
            : "Not set"}
        </p>
      </div>

      {/* DELETE BUTTON */}
      <button
        onClick={async (e) => {
          e.stopPropagation(); // VERY IMPORTANT
          const res = await fetch(`/api/jobs/${job._id}`, {
            method: "DELETE",
          });

          if (res.ok) {
            setJobs(prev => prev.filter(j => j._id !== job._id));
          }
        }}
        className="text-xs text-rose-600 mt-2 hover:underline"
      >
        Delete
      </button>
    </div>
  );
}