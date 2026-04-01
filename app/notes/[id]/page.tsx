"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Note = {
  _id: string;
  title: string;
  content: string;
  createdAt: string;
};

export default function NoteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [note, setNote] = useState<Note | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: "", content: "" });

  useEffect(() => {
    const fetchNote = async () => {
      const res = await fetch(`/api/notes/${params.id}`);
      const data = await res.json();
      setNote(data);
      setEditForm({ title: data.title, content: data.content });
    };
    if (params.id) fetchNote();
  }, [params.id]);

  const handleUpdate = async () => {
    const res = await fetch(`/api/notes/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });

    if (res.ok) {
      const updated = await res.json();
      setNote(updated);
      setIsEditing(false);
    }
  };

  if (!note) return <p className="p-8 text-center">Loading...</p>;

  return (
    <div className="max-w-3xl mx-auto p-8">
      <div className="flex justify-between items-center mb-6">
        <button 
          onClick={() => router.back()} 
          className="text-gray-500 hover:text-black"
        >
          ← Back
        </button>
        <button
          onClick={() => (isEditing ? handleUpdate() : setIsEditing(true))}
          className={`px-4 py-2 rounded-lg text-white font-medium ${
            isEditing ? "bg-green-600 hover:bg-green-700" : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {isEditing ? "Save Changes" : "Edit Note"}
        </button>
      </div>

      {isEditing ? (
        <div className="space-y-4">
          <input
          title="file"
            className="w-full text-3xl font-bold border-b focus:outline-none focus:border-blue-500 pb-2"
            value={editForm.title}
            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
          />
          <textarea
          title="file"
            className="w-full h-64 p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={editForm.content}
            onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
          />
        </div>
      ) : (
        <>
          <h1 className="text-3xl font-bold mb-3">{note.title}</h1>
          <p className="text-sm text-gray-400 mb-6">
            {new Date(note.createdAt).toLocaleString()}
          </p>
          <div className="bg-white p-6 rounded-xl shadow border whitespace-pre-wrap break-words">
            {note.content}
          </div>
        </>
      )}
    </div>
  );
}