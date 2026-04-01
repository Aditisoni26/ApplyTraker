"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

type Job = {
  appliedDate?: string;
  status: string;
};

export default function AnalyticsCharts({ jobs }: { jobs: Job[] }) {
  // 📈 Applications over time
  const dateMap: Record<string, number> = {};

  jobs.forEach((job) => {
    if (!job.appliedDate) return;
    dateMap[job.appliedDate] = (dateMap[job.appliedDate] || 0) + 1;
  });

  const lineData = Object.keys(dateMap).map((date) => ({
    date,
    count: dateMap[date],
  }));

  // 🥧 Status distribution
  const statusCount: Record<string, number> = {
    applied: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
  };

  jobs.forEach((job) => {
    statusCount[job.status]++;
  });

  const pieData = Object.keys(statusCount).map((key) => ({
    name: key,
    value: statusCount[key],
  }));

  const COLORS = ["#3b82f6", "#f59e0b", "#10b981", "#ef4444"];

  return (
    <div className="grid md:grid-cols-2 gap-6 mb-8">

      {/* LINE CHART */}
      <div className="bg-white p-4 rounded-xl shadow">
        <h2 className="font-semibold mb-3">Applications Over Time</h2>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={lineData}>
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="count" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* PIE CHART */}
      <div className="bg-white p-4 rounded-xl shadow">
        <h2 className="font-semibold mb-3">Application Status</h2>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie data={pieData} dataKey="value" outerRadius={80}>
              {pieData.map((_, index) => (
                <Cell key={index} fill={COLORS[index]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}