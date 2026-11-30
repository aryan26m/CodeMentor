"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import {
  Bell,
  LogOut,
  Moon,
  Search,
  Shield,
  Sun,
  User as UserIcon,
} from "lucide-react";

interface SearchResults {
  courses: { id: string; title: string; slug: string }[];
  exercises: { id: string; title: string }[];
}

interface NotificationItem {
  id: string;
  text: string;
  link?: string;
  read: boolean;
}

export function Navbar() {
  const { data: session, status } = useSession();
  const [dark, setDark] = useState(true);
  const [searchQ, setSearchQ] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [notifs, setNotifs] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetch("/api/notifications")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setNotifs(data.notifications ?? []);
        setUnread(data.unreadCount ?? 0);
      })
      .catch(() => {});
  }, [status]);

  useEffect(() => {
    if (searchQ.trim().length < 2) {
      return;
    }
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(searchQ.trim())}`)
        .then((r) => r.json())
        .then((data) => setResults(data))
        .catch(() => {});
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQ]);

  async function toggleNotifs() {
    const next = !showNotifs;
    setShowNotifs(next);
    if (next && unread > 0) {
      await fetch("/api/notifications", { method: "PATCH" }).catch(() => {});
      setUnread(0);
      setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  }

  return (
    <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-5">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="h-8 w-8 rounded-lg bg-indigo-500 flex items-center justify-center font-mono font-bold text-white text-sm">
              {"</>"}
            </div>
            <span className="font-semibold tracking-tight text-base text-white">
              CodeMentor AI
            </span>
          </Link>

          <div className="relative hidden md:block w-60">
            <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="search"
              value={searchQ}
              onChange={(e) => {
                const v = e.target.value;
                setSearchQ(v);
                if (v.trim().length < 2) setResults(null);
              }}
              placeholder="Search courses & exercises..."
              aria-label="Global search"
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            {results &&
              (results.courses.length > 0 || results.exercises.length > 0) && (
                <div className="absolute left-0 right-0 mt-1 p-2 rounded-xl bg-slate-900 border border-slate-700 shadow-xl space-y-1 z-50 text-xs">
                  {results.courses.map((c) => (
                    <Link
                      key={c.id}
                      href={`/courses/${c.slug}`}
                      onClick={() => {
                        setSearchQ("");
                        setResults(null);
                      }}
                      className="block px-2.5 py-1.5 rounded hover:bg-slate-800 text-indigo-300"
                    >
                      Course: {c.title}
                    </Link>
                  ))}
                  {results.exercises.map((e) => (
                    <Link
                      key={e.id}
                      href={`/practice/${e.id}`}
                      onClick={() => {
                        setSearchQ("");
                        setResults(null);
                      }}
                      className="block px-2.5 py-1.5 rounded hover:bg-slate-800 text-emerald-300"
                    >
                      Exercise: {e.title}
                    </Link>
                  ))}
                </div>
              )}
          </div>
        </div>

        <nav className="flex items-center gap-4 text-xs sm:text-sm text-slate-300">
          <Link href="/courses" className="hover:text-white transition-colors">
            Courses
          </Link>
          <Link
            href="/study"
            className="text-indigo-300 hover:text-indigo-200 font-medium transition-colors"
          >
            Study Hub
          </Link>
          <Link
            href="/pricing"
            className="hidden sm:inline hover:text-white transition-colors"
          >
            Pricing
          </Link>

          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label="Toggle color theme"
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
          >
            {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {status === "authenticated" && session?.user ? (
            <>
              <Link
                href="/tutor"
                className="hidden sm:inline hover:text-white transition-colors"
              >
                AI Tutor
              </Link>
              <Link
                href="/dashboard"
                className="hover:text-white transition-colors"
              >
                Dashboard
              </Link>
              <Link
                href="/classrooms"
                className="hidden lg:inline hover:text-white transition-colors"
              >
                Classrooms
              </Link>
              <Link
                href="/certificates"
                className="hidden lg:inline hover:text-white transition-colors"
              >
                Certificates
              </Link>
              {session.user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 transition-colors"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}

              <div className="relative">
                <button
                  type="button"
                  onClick={toggleNotifs}
                  aria-label="Notifications"
                  className="relative p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
                >
                  <Bell className="h-3.5 w-3.5" />
                  {unread > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-rose-500 text-[10px] text-white flex items-center justify-center">
                      {unread}
                    </span>
                  )}
                </button>
                {showNotifs && (
                  <div className="absolute right-0 mt-2 w-72 p-3 rounded-xl bg-slate-900 border border-slate-700 shadow-xl z-50 space-y-2 text-xs">
                    <p className="font-semibold text-white">Notifications</p>
                    {notifs.length === 0 ? (
                      <p className="text-slate-500">No notifications yet.</p>
                    ) : (
                      notifs.slice(0, 5).map((n) => (
                        <Link
                          key={n.id}
                          href={n.link || "/dashboard"}
                          onClick={() => setShowNotifs(false)}
                          className="block p-2 rounded bg-slate-950 border border-slate-800 text-slate-300 hover:border-indigo-500/40"
                        >
                          {n.text}
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </div>

              <Link
                href="/profile"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200"
              >
                <UserIcon className="h-3.5 w-3.5 text-indigo-400" />
                <span className="hidden sm:inline">{session.user.name}</span>
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                aria-label="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="hover:text-white transition-colors">
                Log in
              </Link>
              <Link
                href="/register"
                className="px-3.5 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white font-medium transition-colors"
              >
                Get Started
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
