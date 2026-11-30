"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

export function MarkLessonCompleteButton({
  lessonId,
  initialCompleted,
}: {
  lessonId: string;
  initialCompleted: boolean;
}) {
  const router = useRouter();
  const [completed, setCompleted] = useState(initialCompleted);
  const [saving, setSaving] = useState(false);

  async function handleComplete() {
    if (completed) return;
    setSaving(true);
    const res = await fetch("/api/progress/lesson", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId }),
    });
    setSaving(false);

    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (res.ok) {
      setCompleted(true);
    }
  }

  return (
    <button
      type="button"
      onClick={handleComplete}
      disabled={completed || saving}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
        completed
          ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 cursor-default"
          : "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
      }`}
    >
      <CheckCircle2 className="h-4 w-4" />
      {completed ? "Lesson Completed" : saving ? "Saving..." : "Mark as Complete"}
    </button>
  );
}
