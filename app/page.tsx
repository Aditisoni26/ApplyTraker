"use client";

import { useSession, signIn } from "next-auth/react";
import KanbanBoard from "@/components/KanbanBoard";

export default function Home() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="h-[80vh] flex flex-col justify-center items-center text-center px-4">
        <h1 className="text-4xl font-bold mb-4">
          Track Your Job Applications Smarter
        </h1>

        <p className="text-gray-500 max-w-md mb-6">
          Organize applications, monitor progress, and land your next job faster.
        </p>

        <button
          onClick={() => signIn("google")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium shadow"
        >
          Get Started with Google
        </button>
      </div>
    );
  }

  return (
    <div className="px-8 py-6 bg-gray-50 min-h-screen">
      <KanbanBoard />
    </div>
  );
}