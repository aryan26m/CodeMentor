"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Check,
  Copy,
  Download,
  FileText,
  Lightbulb,
  Loader2,
  RefreshCw,
  Sparkles,
  AlertTriangle,
} from "lucide-react";

export interface LectureNoteData {
  _id?: string;
  sourceType: "VIDEO" | "LESSON" | "CUSTOM";
  sourceId: string;
  title: string;
  summary: string;
  keyConcepts: { term: string; explanation: string }[];
  codeExamples: {
    title: string;
    language: string;
    code: string;
    explanation: string;
  }[];
  commonPitfalls: string[];
  quickTakeaways: string[];
  markdownContent: string;
  provider: "gemini" | "openai" | "fallback";
}

interface LectureNotesPanelProps {
  sourceType: "VIDEO" | "LESSON" | "CUSTOM";
  sourceId: string;
  title: string;
  contextText?: string;
  autoFetchSaved?: boolean;
  compact?: boolean;
}

export function LectureNotesPanel({
  sourceType,
  sourceId,
  title,
  contextText,
  autoFetchSaved = true,
  compact = false,
}: LectureNotesPanelProps) {
  const [note, setNote] = useState<LectureNoteData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!autoFetchSaved || !sourceId) return;
    let active = true;
    fetch(
      `/api/study/notes?sourceType=${encodeURIComponent(
        sourceType
      )}&sourceId=${encodeURIComponent(sourceId)}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active) {
          setError(null);
          setNote(data?.note ?? null);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [sourceType, sourceId, autoFetchSaved]);

  async function handleGenerate(regenerate = false) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/study/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceType,
          sourceId,
          title,
          contextText,
          regenerate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || "Please sign in to generate lecture notes.");
        return;
      }
      setNote(data.note);
    } catch {
      setError("Network error while generating lecture notes.");
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (!note) return;
    navigator.clipboard.writeText(note.markdownContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleDownloadMd() {
    if (!note) return;
    const blob = new Blob([note.markdownContent], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${note.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleDownloadPdf() {
    if (!note) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const margin = 44;
    const maxWidth = 507;
    let y = 50;

    const addWrapped = (text: string, size: number, bold = false, gap = 6) => {
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setFontSize(size);
      const lines = doc.splitTextToSize(text, maxWidth) as string[];
      for (const line of lines) {
        if (y > 780) {
          doc.addPage();
          y = 50;
        }
        doc.text(line, margin, y);
        y += size * 1.35;
      }
      y += gap;
    };

    addWrapped(note.title, 18, true, 10);
    addWrapped("Overview", 13, true, 4);
    addWrapped(note.summary, 10.5, false, 10);

    addWrapped("Key Concepts", 13, true, 4);
    for (const c of note.keyConcepts) {
      addWrapped(`• ${c.term}: ${c.explanation}`, 10.5, false, 4);
    }

    if (note.commonPitfalls.length > 0) {
      y += 6;
      addWrapped("Common Pitfalls", 13, true, 4);
      for (const p of note.commonPitfalls) {
        addWrapped(`• ${p}`, 10.5, false, 4);
      }
    }

    if (note.quickTakeaways.length > 0) {
      y += 6;
      addWrapped("Quick Takeaways", 13, true, 4);
      for (const t of note.quickTakeaways) {
        addWrapped(`• ${t}`, 10.5, false, 4);
      }
    }

    doc.save(`${note.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-notes.pdf`);
  }

  return (
    <div
      className={`rounded-2xl bg-surface border border-border-subtle ${
        compact ? "p-4 sm:p-5 space-y-4" : "p-6 space-y-5"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
            <BookOpen className="h-3.5 w-3.5" />
            AI Lecture Notes
          </div>
          <h3 className="text-base sm:text-lg font-semibold text-foreground mt-0.5">
            {title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {note && (
            <>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--accent-glow)] text-[var(--accent-primary)] border border-[var(--accent-primary)]/30">
                {note.provider === "fallback" ? "Smart Summary" : `Powered by ${note.provider.toUpperCase()}`}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-subtle hover:bg-elevated text-xs text-foreground cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[var(--status-success)]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
              <button
                type="button"
                onClick={handleDownloadMd}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-subtle hover:bg-elevated text-xs text-foreground cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" />
                .MD
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-subtle hover:bg-elevated text-xs text-foreground cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                PDF
              </button>
            </>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={() => handleGenerate(Boolean(note))}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60 text-xs font-medium text-white cursor-pointer transition-colors"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : note ? (
              <RefreshCw className="h-3.5 w-3.5" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {loading ? "Generating..." : note ? "Regenerate Notes" : "Generate Lecture Notes"}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-[var(--status-error-bg)] border border-[var(--status-error)]/30 text-xs text-[var(--status-error)]">
          {error}
        </div>
      )}

      {!note && !loading && (
        <p className="text-sm text-muted">
          Generate structured, exam-ready lecture notes with key concepts, runnable code examples, common pitfalls, and downloadable PDF/Markdown.
        </p>
      )}

      {note && (
        <div className="space-y-5 pt-1">
          <div className="p-4 rounded-xl bg-subtle border border-border-subtle">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
              Overview
            </h4>
            <p className="text-sm text-foreground leading-relaxed">{note.summary}</p>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Key Concepts
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {note.keyConcepts.map((concept, idx) => (
                <div
                  key={`${concept.term}-${idx}`}
                  className="p-3.5 rounded-xl bg-subtle border border-border-subtle"
                >
                  <div className="text-sm font-semibold text-[var(--accent-primary)]">
                    {concept.term}
                  </div>
                  <p className="text-xs text-secondary mt-1 leading-relaxed">
                    {concept.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {note.codeExamples.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Code Examples
              </h4>
              {note.codeExamples.map((ex, idx) => (
                <div
                  key={`${ex.title}-${idx}`}
                  className="rounded-xl bg-subtle border border-border-subtle overflow-hidden"
                >
                  <div className="px-4 py-2 border-b border-border-subtle flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">{ex.title}</span>
                    <span className="text-muted uppercase">{ex.language}</span>
                  </div>
                  <pre className="p-4 text-xs font-mono text-[var(--status-success)] overflow-x-auto">
                    <code>{ex.code}</code>
                  </pre>
                  <div className="px-4 py-2.5 bg-surface border-t border-border-subtle text-xs text-secondary">
                    {ex.explanation}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {note.commonPitfalls.length > 0 && (
              <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--status-warning)]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Common Pitfalls
                </div>
                <ul className="space-y-1.5 text-xs text-secondary list-disc list-inside">
                  {note.commonPitfalls.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            )}

            {note.quickTakeaways.length > 0 && (
              <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--status-success)]">
                  <Lightbulb className="h-3.5 w-3.5" />
                  Quick Takeaways
                </div>
                <ul className="space-y-1.5 text-xs text-secondary list-disc list-inside">
                  {note.quickTakeaways.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
