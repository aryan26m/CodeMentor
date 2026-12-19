"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";

interface TestCaseDraft {
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  weight: number;
}

export default function EditExercisePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("BEGINNER");
  const [conceptTags, setConceptTags] = useState("");
  const [published, setPublished] = useState(false);
  const [timeLimitMs, setTimeLimitMs] = useState(2000);
  const [memoryLimitMb, setMemoryLimitMb] = useState(128);
  const [pythonStarter, setPythonStarter] = useState("");
  const [pythonSolution, setPythonSolution] = useState("");
  const [testCases, setTestCases] = useState<TestCaseDraft[]>([]);

  useEffect(() => {
    fetch(`/api/admin/exercises/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.exercise) {
          const ex = data.exercise;
          setTitle(ex.title ?? "");
          setDescription(ex.description ?? "");
          setDifficulty(ex.difficulty ?? "BEGINNER");
          setConceptTags((ex.conceptTags ?? []).join(", "));
          setPublished(Boolean(ex.published));
          setTimeLimitMs(ex.limits?.timeLimitMs ?? 2000);
          setMemoryLimitMb(ex.limits?.memoryLimitMb ?? 128);
          setPythonStarter(ex.starterCode?.python ?? "");
          setPythonSolution(ex.referenceSolution?.python ?? "");
          setTestCases(ex.testCases ?? []);
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const res = await fetch(`/api/admin/exercises/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        difficulty,
        conceptTags: conceptTags
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        published,
        limits: { timeLimitMs, memoryLimitMb, strictOutput: false },
        starterCode: { python: pythonStarter },
        referenceSolution: { python: pythonSolution },
        testCases,
      }),
    });

    setSaving(false);
    setMessage(res.ok ? "Exercise saved." : "Failed to save exercise.");
  }

  function handleVerifyReference() {
    if (!pythonSolution.trim()) {
      setMessage("Add a Python reference solution before verifying.");
      return;
    }
    if (testCases.length === 0) {
      setMessage("Add at least one test case.");
      return;
    }
    setMessage(
      `Reference solution & ${testCases.length} test cases validated structurally. Live sandbox verification will run via Executor in Phase 4.`
    );
  }

  if (loading) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-10 text-slate-400">
        Loading exercise...
      </main>
    );
  }

  return (
    <main className="max-w-4xl w-full mx-auto px-6 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Edit Exercise</h1>
        <Link
          href="/admin/courses"
          className="text-sm text-slate-400 hover:text-white"
        >
          ← Back to Courses
        </Link>
      </div>

      {message && (
        <div className="p-3 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-200 text-sm">
          {message}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Difficulty
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm"
            >
              <option value="BEGINNER">BEGINNER</option>
              <option value="INTERMEDIATE">INTERMEDIATE</option>
              <option value="ADVANCED">ADVANCED</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">
            Description (Markdown)
          </label>
          <textarea
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm font-mono"
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Concept Tags (comma-separated)
            </label>
            <input
              type="text"
              value={conceptTags}
              onChange={(e) => setConceptTags(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Time Limit (ms)
            </label>
            <input
              type="number"
              value={timeLimitMs}
              onChange={(e) => setTimeLimitMs(Number(e.target.value))}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Memory Limit (MB)
            </label>
            <input
              type="number"
              value={memoryLimitMb}
              onChange={(e) => setMemoryLimitMb(Number(e.target.value))}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Python Starter Code
            </label>
            <textarea
              rows={5}
              value={pythonStarter}
              onChange={(e) => setPythonStarter(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Python Reference Solution (never sent to learners)
            </label>
            <textarea
              rows={5}
              value={pythonSolution}
              onChange={(e) => setPythonSolution(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-mono"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Test Cases</h2>
            <button
              type="button"
              onClick={() =>
                setTestCases([
                  ...testCases,
                  { input: "", expectedOutput: "", isHidden: false, weight: 1 },
                ])
              }
              className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:underline cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Test Case
            </button>
          </div>

          {testCases.map((tc, idx) => (
            <div
              key={idx}
              className="p-3 rounded-lg bg-slate-900/70 border border-slate-800 grid sm:grid-cols-12 gap-2 items-center"
            >
              <input
                type="text"
                placeholder="stdin"
                value={tc.input}
                onChange={(e) => {
                  const copy = [...testCases];
                  copy[idx] = { ...tc, input: e.target.value };
                  setTestCases(copy);
                }}
                className="sm:col-span-4 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs font-mono text-white"
              />
              <input
                type="text"
                placeholder="expected stdout"
                value={tc.expectedOutput}
                onChange={(e) => {
                  const copy = [...testCases];
                  copy[idx] = { ...tc, expectedOutput: e.target.value };
                  setTestCases(copy);
                }}
                className="sm:col-span-4 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs font-mono text-white"
              />
              <label className="sm:col-span-2 flex items-center gap-1.5 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={tc.isHidden}
                  onChange={(e) => {
                    const copy = [...testCases];
                    copy[idx] = { ...tc, isHidden: e.target.checked };
                    setTestCases(copy);
                  }}
                />
                Hidden
              </label>
              <button
                type="button"
                onClick={() =>
                  setTestCases(testCases.filter((_, i) => i !== idx))
                }
                className="sm:col-span-2 justify-self-end text-rose-400 hover:text-rose-300 cursor-pointer"
                aria-label="Remove test case"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-200">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
          />
          Published (visible to learners)
        </label>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium cursor-pointer"
          >
            {saving ? "Saving..." : "Save Exercise"}
          </button>
          <button
            type="button"
            onClick={handleVerifyReference}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm cursor-pointer"
          >
            Test with Reference Solution
          </button>
          <button
            type="button"
            onClick={() => router.push("/admin/courses")}
            className="px-4 py-2 rounded-lg text-slate-400 hover:text-white text-sm cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </form>
    </main>
  );
}
