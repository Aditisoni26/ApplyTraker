"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import AuthButtons from "./AuthButtons";

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();

  const linkClass = (path: string) =>
    `text-base font-semibold transition-all duration-200 px-4 py-2 rounded-xl ${
      pathname === path
        ? "bg-blue-100 text-blue-700 shadow-sm"
        : "text-gray-700 hover:text-blue-600 hover:bg-gray-100"
    }`;

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-10 py-4 bg-white/80 backdrop-blur-md border-b shadow-sm">

      {/* LEFT: LOGO */}
      <div className="flex items-center gap-3 min-w-[200px]">
        <div className="bg-blue-600 p-2.5 rounded-xl shadow">
          <div className="w-4 h-4 bg-white rounded-sm" />
        </div>
        <Link
          href="/"
          className="text-2xl font-extrabold tracking-tight text-gray-900 hover:text-blue-600 transition"
        >
          ApplyTracker
        </Link>
      </div>

      {/* CENTER: NAVIGATION (FIXES EMPTY SPACE) */}
      {session && (
        <div className="flex items-center gap-6 bg-gray-50 px-6 py-2 rounded-2xl shadow-inner">

          <Link href="/" className={linkClass("/")}>
            Dashboard
          </Link>

          <Link href="/resume" className={linkClass("/resume")}>
            Resume
          </Link>

          <Link href="/notes" className={linkClass("/notes")}>
            Notes
          </Link>

        </div>
      )}

      {/* RIGHT: USER */}
      <div className="flex items-center gap-5 min-w-[220px] justify-end">
        {session ? (
          <>
            {/* USER INFO */}
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-gray-900">
                {session.user?.name}
              </p>
              <p className="text-xs text-gray-500">Welcome back</p>
            </div>

            {/* AVATAR */}
            <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-blue-600 to-blue-400 flex items-center justify-center text-white text-lg font-bold shadow-md ring-2 ring-white">
              {session.user?.name?.[0]}
            </div>

            <AuthButtons />
          </>
        ) : (
          <AuthButtons />
        )}
      </div>
    </nav>
  );
}