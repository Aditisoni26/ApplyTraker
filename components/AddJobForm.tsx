"use client";
import { useState } from "react";

export default function AddJobForm({ onSuccess }: { onSuccess: () => void }) {
  const [form, setForm] = useState({
    title: "",
    company: "",
    status: "applied",
    contactEmail: "",
    contactPhone: "",
    appliedDate: new Date().toISOString().split("T")[0],
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Prevent page reload
    if (!form.title || !form.company) return alert("Title and Company required");

    setLoading(true);
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    console.log("FORM DATA:", form);
    setLoading(false);

    if (res.ok) {
      setForm({ title: "", company: "", status: "applied", contactEmail: "", contactPhone: "", appliedDate: "" });
      
      onSuccess();
    }
  };

  return (
    <div className="w-full">
      <h2 className="text-xl font-bold mb-6 text-slate-900">Add New Opportunity</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input 
          placeholder="Job Title" 
          className="border p-3 rounded-xl outline-none focus:border-blue-500" 
          value={form.title} 
          onChange={(e) => setForm({...form, title: e.target.value})} 
        />
        <input 
          placeholder="Company" 
          className="border p-3 rounded-xl outline-none focus:border-blue-500" 
          value={form.company} 
          onChange={(e) => setForm({...form, company: e.target.value})} 
        />
        <input 
          placeholder="HR Email" 
          className="border p-3 rounded-xl outline-none focus:border-blue-500" 
          value={form.contactEmail} 
          onChange={(e) => setForm({...form, contactEmail: e.target.value})} 
        />
        <input 
          placeholder="HR Phone" 
          className="border p-3 rounded-xl outline-none focus:border-blue-500" 
          value={form.contactPhone} 
          onChange={(e) => setForm({...form, contactPhone: e.target.value})} 
        />
        <input 
        title="date"
          type="date" 
          className="border p-3 rounded-xl outline-none focus:border-blue-500" 
          value={form.appliedDate} 
          onChange={(e) => setForm({...form, appliedDate: e.target.value})} 
        />
        <select 
        title="status"
          className="border p-3 rounded-xl outline-none" 
          value={form.status} 
          onChange={(e) => setForm({...form, status: e.target.value})}
        >
          <option value="applied">Applied</option>
          <option value="interview">Interview</option>
          <option value="offer">Offer</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      <button 
        onClick={handleSubmit}
        disabled={loading}
        className="mt-6 w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 disabled:bg-slate-300 transition"
      >
        {loading ? "Saving..." : "Add Job"}
      </button>
    </div>
  );
}