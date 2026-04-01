"use client";

import { useState } from "react";

type Skill = {
  skill: string;
  count: number;
};

type ResumeResult = {
  score: number;
  suggestions: string[];
  skillAnalysis: Skill[];
  insights: {
    readiness: string;
    strongSkills: string[];
    weakSkills: string[];
    projectCount: number;
    hasExperience: boolean;
  };
};

export default function ResumePage() {
  const [file, setFile] = useState<File | null>(null);
  const [jobRole, setJobRole] = useState("");
  const [result, setResult] = useState<ResumeResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!file || !jobRole) return alert("Fill all fields");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("jobRole", jobRole);

    setLoading(true);

    const res = await fetch("/api/resume/analyze", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setResult(data.data);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 px-6 py-10">

      <div className="max-w-5xl mx-auto space-y-10">

        {/* HEADER */}
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-800">
            Resume Analyzer
          </h1>
          <p className="text-gray-500 mt-2">
            Improve your resume with real insights
          </p>
        </div>

        {/* 🔥 IMPROVED UPLOAD */}
        <div className="bg-white/80 backdrop-blur p-6 rounded-2xl shadow-lg border">

          <div className="grid md:grid-cols-2 gap-6">

            {/* Role */}
            <div>
              <label className="text-sm font-medium text-gray-600">
                Target Role
              </label>
              <input
                type="text"
                placeholder="Frontend Developer"
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                className="mt-1 w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {/* File Upload */}
            <div>
              <label className="text-sm font-medium text-gray-600">
                Upload Resume
              </label>

              <div className="relative mt-1">
                <input
                title="file"
                  type="file"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={(e) =>
                    setFile(e.target.files?.[0] || null)
                  }
                />

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 hover:bg-blue-50 transition">
                  <p className="text-sm text-gray-500">
                    {file ? file.name : "Click or drag file here"}
                  </p>
                </div>
              </div>
            </div>

          </div>

          <button
            onClick={handleSubmit}
            className="mt-6 w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:opacity-90 transition"
          >
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>
        </div>

        {/* RESULTS */}
        {result && (
          <div className="space-y-8">

            {/* HERO */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-8 rounded-3xl flex justify-between items-center shadow-lg">

              <div>
                <p className="text-sm opacity-80">Score</p>
                <h2 className="text-5xl font-bold">{result.score}</h2>
                <p className="text-sm mt-1">
                  {result.insights.readiness}
                </p>
              </div>

              <div className="text-right text-sm opacity-90">
                <p>Projects: {result.insights.projectCount}</p>
                <p>
                  Experience:{" "}
                  {result.insights.hasExperience ? "Yes" : "No"}
                </p>
              </div>
            </div>

            {/* SKILLS (2 COLUMN) */}
            <div className="bg-white p-6 rounded-2xl shadow border">
              <h3 className="font-semibold mb-4 text-gray-800">
                Skill Strength
              </h3>

              <div className="grid md:grid-cols-2 gap-5">
                {result.skillAnalysis.map((s, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{s.skill}</span>
                      <span className="text-gray-400">{s.count}</span>
                    </div>

                    <div className="h-2 bg-gray-200 rounded-full">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                        style={{
                          width: `${Math.min(s.count * 25, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* INSIGHTS */}
            <div className="grid md:grid-cols-2 gap-6">

              <div className="bg-green-50 p-6 rounded-2xl border">
                <h3 className="text-green-700 font-semibold mb-3">
                  Strong Skills
                </h3>

                <div className="flex flex-wrap gap-2">
                  {result.insights.strongSkills.map((s, i) => (
                    <span
                      key={i}
                      className="bg-green-200 text-green-800 px-3 py-1 rounded-full text-xs"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-yellow-50 p-6 rounded-2xl border">
                <h3 className="text-yellow-700 font-semibold mb-3">
                  Needs Improvement
                </h3>

                <div className="flex flex-wrap gap-2">
                  {result.insights.weakSkills.map((s, i) => (
                    <span
                      key={i}
                      className="bg-yellow-200 text-yellow-800 px-3 py-1 rounded-full text-xs"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

            </div>

            {/* ACTION PLAN */}
            <div className="bg-white p-6 rounded-2xl shadow border">
              <h3 className="font-semibold mb-4 text-gray-800">
                Action Plan
              </h3>

              <div className="grid md:grid-cols-2 gap-4">
                {result.suggestions.map((s, i) => (
                  <div
                    key={i}
                    className="p-4 bg-blue-50 rounded-lg border text-sm hover:border-blue-400 transition"
                  >
                    {s}
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}