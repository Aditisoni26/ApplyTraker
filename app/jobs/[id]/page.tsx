"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

/* ---------- TYPES ---------- */

type JobStatus = "applied" | "interview" | "offer" | "rejected";

interface Job {
  _id: string;
  title: string;
  company: string;
  jobLink?: string;
  status: JobStatus;
  interviewQuestions?: string;
  interviewMistakes?: string;
  rejectionType?: "SKILL_GAP" | "NO_RESPONSE" | "CULTURE_FIT" | "";
  rejectionNote?: string;
  successFactors?: string;
  strengths?: string;
}

/* ---------- MAIN COMPONENT ---------- */

export default function JobDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch(`/api/jobs/${id}`);
      if (!res.ok) {
        setLoading(false);
        return;
      }
      const data = await res.json();
      setJob(data);
      setLoading(false);
    })();
  }, [id]);

  const handleChange = (field: keyof Job, value: string) => {
    setJob((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  const handleSave = async () => {
    if (!job) return;
    setSaving(true);
    setSaved(false);

    await fetch(`/api/jobs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(job),
    });

    setSaving(false);
    setSaved(true);

    setTimeout(() => setSaved(false), 2000);
  };

  if (loading) return <p className="p-6">Loading...</p>;
  if (!job) return <p className="p-6">Job not found</p>;

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <button
        onClick={() => router.push("/")}
        className="mb-6 text-sm text-blue-600 hover:underline"
      >
        ← Back to Dashboard
      </button>

      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
          <p className="text-gray-500">{job.company}</p>
        </div>

        <Card title="Basic Info">
          <Input
            label="Job Title"
            value={job.title}
            onChange={(v: string) => handleChange("title", v)}
          />
          <Input
            label="Company"
            value={job.company}
            onChange={(v: string) => handleChange("company", v)}
          />
          <Input
            label="Job Link"
            value={job.jobLink || ""}
            onChange={(v: string) => handleChange("jobLink", v)}
          />

          <select
            title="status"
            value={job.status}
            onChange={(e) => handleChange("status", e.target.value as JobStatus)}
            className="border p-3 rounded-xl w-full bg-white"
          >
            <option value="applied">Applied</option>
            <option value="interview">Interview</option>
            <option value="offer">Offer</option>
            <option value="rejected">Rejected</option>
          </select>
        </Card>

        {job.status === "interview" && (
          <Card title="Interview Notes">
            <Textarea
              label="Questions Asked"
              value={job.interviewQuestions || ""}
              onChange={(v: string) => handleChange("interviewQuestions", v)}
            />
            <Textarea
              label="Mistakes"
              value={job.interviewMistakes || ""}
              onChange={(v: string) => handleChange("interviewMistakes", v)}
            />
          </Card>
        )}

        {job.status === "rejected" && (
          <Card title="Rejection Analysis" color="red">
            <select
              title="rejectionType"
              value={job.rejectionType || ""}
              onChange={(e) => handleChange("rejectionType", e.target.value)}
              className="border p-3 rounded-xl w-full bg-white"
            >
              <option value="">Select Reason</option>
              <option value="SKILL_GAP">Skill Gap</option>
              <option value="NO_RESPONSE">No Response</option>
              <option value="CULTURE_FIT">Culture Fit</option>
            </select>

            <Textarea
              label="What went wrong"
              value={job.rejectionNote || ""}
              onChange={(v: string) => handleChange("rejectionNote", v)}
            />
          </Card>
        )}

        {job.status === "offer" && (
          <Card title="Success Insights" color="green">
            <Textarea
              label="What worked"
              value={job.successFactors || ""}
              onChange={(v: string) => handleChange("successFactors", v)}
            />
            <Textarea
              label="Strengths"
              value={job.strengths || ""}
              onChange={(v: string) => handleChange("strengths", v)}
            />
          </Card>
        )}

        <div className="flex items-center gap-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:bg-gray-300"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
          {saved && <span className="text-green-600 text-sm">Saved ✓</span>}
        </div>
      </div>
    </div>
  );
}

/* ---------- UI COMPONENTS WITH PROPS ---------- */

interface CardProps {
  title: string;
  children: React.ReactNode;
  color?: "red" | "green";
}

function Card({ title, children, color }: CardProps) {
  const borderColor = 
    color === "red" ? "border-red-200" : 
    color === "green" ? "border-green-200" : "";

  return (
    <div className={`bg-white p-5 rounded-2xl shadow-md border ${borderColor}`}>
      <h2 className="font-semibold mb-3 text-gray-800">{title}</h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

interface InputProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
}

function Input({ label, value, onChange }: InputProps) {
  return (
    <div>
      <label className="text-sm text-gray-600">{label}</label>
      <input
      title="file"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border p-3 rounded-xl w-full mt-1 focus:ring-2 focus:ring-blue-400 outline-none"
      />
    </div>
  );
}

function Textarea({ label, value, onChange }: InputProps) { // Re-using InputProps as it's the same structure
  return (
    <div>
      <label className="text-sm text-gray-600">{label}</label>
      <textarea
      title="file"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border p-3 rounded-xl w-full mt-1 h-32 focus:ring-2 focus:ring-blue-400 outline-none"
      />
    </div>
  );
}