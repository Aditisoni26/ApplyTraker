"use client";

import { useEffect, useState, useCallback } from "react";
import { 
  Plus, 
  Trash2, 
  StickyNote, 
  Loader2, 
  FileText, 
  AlertCircle, 
  
} from "lucide-react";
import Link from "next/link";

type Note = {
  _id: string;
  title: string;
  content: string;
};

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Memoize fetchNotes to avoid "cascading render" warnings
  const fetchNotes = useCallback(async () => {
    try {
     const res = await fetch("/api/notes");
const data = await res.json();

// 🔥 FIX (handle both cases)
setNotes(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      console.error("Failed to fetch notes", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const handleAdd = async () => {
    if (!title || !content) return;
    
    setIsSubmitting(true);
    try {
      await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });
      setTitle("");
      setContent("");
      await fetchNotes(); // Refresh list
    } catch (err) {
      alert("Error adding note");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
  // 1. Ask for confirmation (Optional but recommended)
  if (!confirm("Are you sure you want to delete this note?")) return;

  const res = await fetch(`/api/notes/${id}`, {
    method: "DELETE",
  });

  if (res.ok) {
    // 2. Update the UI locally without needing a page reload
    // We keep all notes EXCEPT the one with the ID we just deleted
    setNotes((prevNotes) => prevNotes.filter((note) => note._id !== id));
    
    // 3. (Optional) Provide feedback
    console.log("Deleted successfully");
  } else {
    alert("Delete failed");
  }
};
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <div className="max-w-5xl mx-auto px-6 py-12">
        
        {/* --- HEADER --- */}
        <header className="mb-10 border-b border-slate-200 pb-8 flex justify-between items-end">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <StickyNote className="w-6 h-6 text-blue-600" />
              <h1 className="text-2xl font-bold tracking-tight">Professional Notes</h1>
            </div>
            <p className="text-sm text-slate-500">Capture thoughts and job search reminders</p>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full">
              {notes.length} Notes
            </span>
          </div>
        </header>

        <div className="grid lg:grid-cols-3 gap-10">
          
          {/* --- CREATE NOTE PANEL --- */}
          <section className="lg:col-span-1">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm sticky top-24">
              <h2 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-600" /> Quick Add
              </h2>
              <div className="space-y-4">
                <input
                  placeholder="Note Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition"
                />
                <textarea
                  placeholder="Start typing..."
                  value={content}
                  rows={4}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition resize-none"
                />
                <button
                  onClick={handleAdd}
                  disabled={isSubmitting || !title}
                  className="w-full bg-slate-950 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-slate-800 transition disabled:bg-slate-300 shadow-lg shadow-slate-200"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Note"}
                </button>
              </div>
            </div>
          </section>

          {/* --- LIST PANEL --- */}
          <section className="lg:col-span-2">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin mb-2" />
                <p className="text-sm">Loading your vault...</p>
              </div>
            ) : notes.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl py-20 text-center">
                <FileText className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="text-slate-500 font-medium">Your note vault is empty.</p>
                <p className="text-xs text-slate-400">Create your first note on the left.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-5">
  {notes.map((note) => (
    <Link href={`/notes/${note._id}`} key={note._id}>
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-blue-300 transition-all cursor-pointer">

        {/* TITLE */}
        <h3 className="font-semibold text-slate-900 mb-2 line-clamp-1">
          {note.title}
        </h3>

        {/* CONTENT PREVIEW */}
        <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
          {note.content}
        </p>

        {/* FOOTER */}
        <div className="mt-3 flex justify-between items-center">
          <span className="text-xs text-blue-600 font-medium">
            View Note →
          </span>

          <button
            onClick={(e) => {
              e.preventDefault();
              handleDelete(note._id);
            }}
            className="text-xs text-red-500 hover:underline"
          >
            Delete
          </button>
        </div>

      </div>
    </Link>
  ))}
</div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}