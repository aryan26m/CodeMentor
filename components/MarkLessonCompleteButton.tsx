"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";

export function MarkLessonCompleteButton({
  lessonId,
  initialCompleted,
}: {
  lessonId: string;
  initialCompleted: boolean;
}) {
  const router = useRouter();
  const [completed, setCompleted] = React.useState(initialCompleted);
  const [saving, setSaving] = React.useState(false);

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
      toast.success("Lesson completed!", {
        description: "Progress saved to your learning dashboard.",
      });
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduced) {
        confetti({
          particleCount: 45,
          spread: 55,
          origin: { y: 0.75 },
        });
      }
    }
  }

  return (
    <Button
      type="button"
      variant={completed ? "secondary" : "primary"}
      loading={saving}
      success={completed}
      disabled={completed || saving}
      onClick={handleComplete}
    >
      {!saving && !completed && <CheckCircle2 className="h-4 w-4" />}
      {completed ? "Lesson Completed" : saving ? "Saving..." : "Mark as Complete"}
    </Button>
  );
}
