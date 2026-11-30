"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  Check,
  ClipboardList,
  Copy,
  GraduationCap,
  Plus,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";

interface TaughtClassroom {
  id: string;
  name: string;
  inviteCode: string;
  memberCount: number;
  assignments: {
    id: string;
    title: string;
    dueDate: string;
    exerciseCount: number;
  }[];
  weaknessReport: {
    weakTopics: { topic: string; avgMastery: number }[];
    topMistakes: { category: string; count: number }[];
  };
}

interface JoinedClassroom {
  id: string;
  name: string;
  inviteCode: string;
  memberCount: number;
  assignments: {
    id: string;
    title: string;
    dueDate: string;
    exercises: { id: string; title: string }[];
  }[];
}

function defaultDueDateInputValue(): string {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date.toISOString().slice(0, 10);
}

export default function ClassroomsPage() {
  const [taught, setTaught] = useState<TaughtClassroom[]>([]);
  const [joined, setJoined] = useState<JoinedClassroom[]>([]);
  const [exercises, setExercises] = useState<{ id: string; title: string }[]>(
    []
  );
  const [loading, setLoading] = useState(true);

  const [newName, setNewName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  // Assignment modal state
  const [assignClassroom, setAssignClassroom] =
    useState<TaughtClassroom | null>(null);
  const [assignTitle, setAssignTitle] = useState("");
  const [assignDue, setAssignDue] = useState(defaultDueDateInputValue);
  const [selectedExIds, setSelectedExIds] = useState<string[]>([]);
  const [exSearch, setExSearch] = useState("");
  const [assignSubmitting, setAssignSubmitting] = useState(false);
  const [assignErr, setAssignErr] = useState("");

  async function refresh() {
    try {
      const res = await fetch("/api/classrooms");
      if (res.ok) {
        const data = await res.json();
        setTaught(data.taught ?? []);
        setJoined(data.joined ?? []);
        setExercises(data.availableExercises ?? []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/classrooms")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        if (data) {
          setTaught(data.taught ?? []);
          setJoined(data.joined ?? []);
          setExercises(data.availableExercises ?? []);
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredExercises = useMemo(() => {
    const q = exSearch.trim().toLowerCase();
    if (!q) return exercises;
    return exercises.filter((ex) => ex.title.toLowerCase().includes(q));
  }, [exercises, exSearch]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");
    setCreating(true);
    try {
      const res = await fetch("/api/classrooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create", name: newName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data?.error?.message || "Failed to create classroom");
        return;
      }
      setNewName("");
      setMsg(
        `Created classroom "${data.classroom.name}" (Invite code: ${data.classroom.inviteCode})`
      );
      await refresh();
    } finally {
      setCreating(false);
    }
  }

  async function handleJoin(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");
    setJoining(true);
    try {
      const res = await fetch("/api/classrooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "join", inviteCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data?.error?.message || "Failed to join classroom");
        return;
      }
      setInviteCode("");
      setMsg(`Joined classroom "${data.classroom.name}"`);
      await refresh();
    } finally {
      setJoining(false);
    }
  }

  function handleCopyCode(id: string, code: string) {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  }

  function openAssignModal(classroom: TaughtClassroom) {
    setAssignClassroom(classroom);
    setAssignTitle("");
    setAssignDue(defaultDueDateInputValue());
    setSelectedExIds(exercises.length > 0 ? [exercises[0].id] : []);
    setExSearch("");
    setAssignErr("");
  }

  function toggleExercise(id: string) {
    setSelectedExIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleCreateAssignment(e: FormEvent) {
    e.preventDefault();
    if (!assignClassroom) return;
    if (selectedExIds.length === 0) {
      setAssignErr("Select at least one exercise for the assignment.");
      return;
    }

    setAssignSubmitting(true);
    setAssignErr("");
    try {
      const dueIso = new Date(`${assignDue}T23:59:59`).toISOString();
      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classroomId: assignClassroom.id,
          title: assignTitle,
          exerciseIds: selectedExIds,
          dueDate: dueIso,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setAssignErr(
          data?.error?.message || "Failed to publish assignment."
        );
        return;
      }
      const createdTitle = assignTitle;
      const targetName = assignClassroom.name;
      setAssignClassroom(null);
      setMsg(`Published "${createdTitle}" to ${targetName}.`);
      await refresh();
    } finally {
      setAssignSubmitting(false);
    }
  }

  const isEmpty = !loading && taught.length === 0 && joined.length === 0;

  return (
    <main className="max-w-5xl w-full mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium mb-3">
            <GraduationCap className="h-3.5 w-3.5" />
            Institution &amp; Cohort Mode
          </div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2.5">
            <Users className="h-7 w-7 text-indigo-400" />
            Classrooms
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Create cohorts, share invite codes, publish coding assignments with
            deadlines, and track class-wide topic mastery and common mistakes.
          </p>
        </div>
      </div>

      {msg && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-300">
          <span>{msg}</span>
          <button
            type="button"
            onClick={() => setMsg("")}
            className="text-emerald-300/70 hover:text-emerald-200 cursor-pointer"
            aria-label="Dismiss message"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {err && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-300">
          <span>{err}</span>
          <button
            type="button"
            onClick={() => setErr("")}
            className="text-rose-300/70 hover:text-rose-200 cursor-pointer"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <form
          onSubmit={handleCreate}
          className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">
              Create Classroom
            </h2>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
              Institution Plan
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Launch a new cohort and get a shareable 6-character invite code.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              required
              minLength={3}
              placeholder="e.g. CS101 Fall Cohort"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer shrink-0 transition-colors"
            >
              {creating ? "Creating..." : "Create"}
            </button>
          </div>
        </form>

        <form
          onSubmit={handleJoin}
          className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3"
        >
          <h2 className="text-sm font-semibold text-white">
            Join with Invite Code
          </h2>
          <p className="text-xs text-slate-400">
            Enter the code shared by your instructor to access cohort assignments.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              required
              minLength={4}
              placeholder="e.g. AB12CD"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white uppercase font-mono placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={joining}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-semibold cursor-pointer shrink-0 transition-colors"
            >
              {joining ? "Joining..." : "Join"}
            </button>
          </div>
        </form>
      </div>

      {loading && (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-36 rounded-xl bg-slate-900/50 border border-slate-800/70 animate-pulse"
            />
          ))}
        </div>
      )}

      {isEmpty && (
        <div className="p-10 rounded-xl bg-slate-900/50 border border-dashed border-slate-800 text-center space-y-2">
          <Sparkles className="h-8 w-8 text-indigo-400 mx-auto" />
          <h3 className="text-base font-semibold text-white">
            No classrooms yet
          </h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Create a classroom above if you are an instructor, or enter an invite
            code to join your cohort.
          </p>
        </div>
      )}

      {taught.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              Classrooms You Teach
            </h2>
            <span className="text-xs text-slate-400">
              {taught.length} {taught.length === 1 ? "cohort" : "cohorts"}
            </span>
          </div>

          {taught.map((c) => (
            <div
              key={c.id}
              className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-white">
                    {c.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-400">
                    <span>Invite Code:</span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(c.id, c.inviteCode)}
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-950 border border-slate-700 font-mono text-indigo-300 hover:border-indigo-500/60 cursor-pointer"
                      title="Copy invite code"
                    >
                      {c.inviteCode}
                      {copiedId === c.id ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3 text-slate-400" />
                      )}
                    </button>
                    <span>
                      · {c.memberCount}{" "}
                      {c.memberCount === 1 ? "student" : "students"}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openAssignModal(c)}
                  disabled={exercises.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-xs font-medium text-indigo-200 disabled:opacity-50 cursor-pointer transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New Assignment
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <p className="font-semibold text-slate-300">
                    Class-Wide Weak Topics
                  </p>
                  {c.weaknessReport.weakTopics.length === 0 ? (
                    <p className="text-slate-500">No student data yet.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {c.weaknessReport.weakTopics.map((w, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between text-slate-300"
                        >
                          <span>{w.topic}</span>
                          <span className="font-mono text-amber-300">
                            {w.avgMastery}/100
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <p className="font-semibold text-slate-300">
                    Top Class Mistakes
                  </p>
                  {c.weaknessReport.topMistakes.length === 0 ? (
                    <p className="text-slate-500">No mistakes logged yet.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {c.weaknessReport.topMistakes.map((m, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between text-slate-300"
                        >
                          <span>{m.category}</span>
                          <span className="font-mono text-rose-300">
                            {m.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <ClipboardList className="h-3.5 w-3.5 text-indigo-400" />
                  Published Assignments ({c.assignments.length})
                </p>
                {c.assignments.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No assignments published yet. Click &ldquo;New Assignment&rdquo; to
                    assign exercises.
                  </p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {c.assignments.map((a) => (
                      <div
                        key={a.id}
                        className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="text-white font-medium truncate">
                            {a.title}
                          </p>
                          <p className="text-slate-500 flex items-center gap-1 mt-0.5">
                            <Calendar className="h-3 w-3" />
                            Due {new Date(a.dueDate).toLocaleDateString()}
                          </p>
                        </div>
                        <span className="shrink-0 px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                          {a.exerciseCount}{" "}
                          {a.exerciseCount === 1 ? "exercise" : "exercises"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {joined.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              Enrolled Classrooms
            </h2>
            <span className="text-xs text-slate-400">
              {joined.length} {joined.length === 1 ? "cohort" : "cohorts"}
            </span>
          </div>

          {joined.map((c) => (
            <div
              key={c.id}
              className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-white">{c.name}</h3>
                <span className="text-xs text-slate-400">
                  {c.memberCount} {c.memberCount === 1 ? "member" : "members"} ·{" "}
                  <span className="font-mono text-slate-300">
                    {c.inviteCode}
                  </span>
                </span>
              </div>

              {c.assignments.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No assignments posted in this classroom yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {c.assignments.map((a) => (
                    <div
                      key={a.id}
                      className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="text-white font-medium">{a.title}</p>
                        <p className="text-slate-500 flex items-center gap-1 mt-0.5">
                          <Calendar className="h-3 w-3" />
                          Due {new Date(a.dueDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {a.exercises.map((ex) => (
                          <Link
                            key={ex.id}
                            href={`/practice/${ex.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/25 transition-colors"
                          >
                            <BookOpen className="h-3 w-3" />
                            {ex.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {assignClassroom && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="assign-modal-title"
        >
          <form
            onSubmit={handleCreateAssignment}
            className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="assign-modal-title"
                  className="text-lg font-semibold text-white"
                >
                  New Assignment
                </h3>
                <p className="text-xs text-slate-400">
                  For {assignClassroom.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssignClassroom(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {assignErr && (
              <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                {assignErr}
              </p>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Assignment Title
              </label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={150}
                placeholder="e.g. Week 2: Loops & Conditionals"
                value={assignTitle}
                onChange={(e) => setAssignTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Due Date
              </label>
              <input
                type="date"
                required
                value={assignDue}
                onChange={(e) => setAssignDue(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-300">
                  Select Exercises ({selectedExIds.length} selected)
                </label>
              </div>
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter exercises..."
                  value={exSearch}
                  onChange={(e) => setExSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="max-h-44 overflow-y-auto rounded-lg border border-slate-800 bg-slate-950 divide-y divide-slate-800/70">
                {filteredExercises.length === 0 ? (
                  <p className="p-3 text-xs text-slate-500">
                    No matching exercises found.
                  </p>
                ) : (
                  filteredExercises.map((ex) => {
                    const checked = selectedExIds.includes(ex.id);
                    return (
                      <label
                        key={ex.id}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs text-slate-200 hover:bg-slate-900/70 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleExercise(ex.id)}
                          className="rounded border-slate-700 bg-slate-900 text-indigo-500"
                        />
                        <span className="truncate">{ex.title}</span>
                      </label>
                    );
                  })
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAssignClassroom(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={assignSubmitting}
                className="px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-xs font-semibold text-white cursor-pointer"
              >
                {assignSubmitting ? "Publishing..." : "Publish Assignment"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
