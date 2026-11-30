import { getAuthSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { BookOpen, BarChart3, Users } from "lucide-react";

export default async function AdminPage() {
  const session = await getAuthSession();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  return (
    <main className="max-w-5xl w-full mx-auto px-6 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-amber-300">Admin Console</h1>
        <p className="text-slate-400 text-sm mt-1">
          Manage courses, topics, lessons, exercises, and platform analytics.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Link
          href="/admin/courses"
          className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-amber-400/50 transition-colors"
        >
          <BookOpen className="h-6 w-6 text-amber-400 mb-3" />
          <h2 className="font-semibold text-white">Courses &amp; Curriculum</h2>
          <p className="text-sm text-slate-400 mt-1">
            Create, edit, publish, and reorder courses, topics, lessons, and exercises.
          </p>
        </Link>

        <Link
          href="/admin/users"
          className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-amber-400/50 transition-colors"
        >
          <Users className="h-6 w-6 text-indigo-400 mb-3" />
          <h2 className="font-semibold text-white">Learners &amp; Roles</h2>
          <p className="text-sm text-slate-400 mt-1">
            Inspect learner activity and plans (expanded in Phase 6).
          </p>
        </Link>

        <Link
          href="/admin/analytics"
          className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-amber-400/50 transition-colors"
        >
          <BarChart3 className="h-6 w-6 text-emerald-400 mb-3" />
          <h2 className="font-semibold text-white">Analytics &amp; CSV</h2>
          <p className="text-sm text-slate-400 mt-1">
            Submission pass rates, AI tutor ratings, and cohort exports (Phase 6).
          </p>
        </Link>
      </div>
    </main>
  );
}
