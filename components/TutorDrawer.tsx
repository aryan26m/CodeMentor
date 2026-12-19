"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Bot, Lightbulb, Send, ThumbsDown, ThumbsUp, X } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  hintLevel?: number;
  mistakeCategory?: string;
  interactionId?: string;
  rated?: "UP" | "DOWN";
}

export function TutorDrawer({
  exerciseId,
  language = "python",
  code,
  onClose,
  autoExplainTrigger,
}: {
  exerciseId?: string;
  language?: "python" | "javascript" | "cpp" | "java";
  code?: string;
  onClose?: () => void;
  autoExplainTrigger?: number;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [hintLevel, setHintLevel] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const url = exerciseId
      ? `/api/tutor/chat?exerciseId=${exerciseId}`
      : "/api/tutor/chat";
    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.messages) return;
        setMessages(data.messages);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [exerciseId]);

  async function requestHint(level: 1 | 2 | 3) {
    if (!exerciseId) return;
    setHintLevel(level);
    setLoading(true);
    setError("");
    setMessages((prev) => [
      ...prev,
      { role: "user", content: `Requesting L${level} hint` },
    ]);

    const res = await fetch("/api/tutor/explain-failure", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ exerciseId, language, code, hintLevel: level }),
    });
    const data = await res.json().catch(() => null);
    setLoading(false);

    if (!res.ok) {
      setError(data?.error?.message || "Failed to get hint");
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: data.response.message,
        hintLevel: data.response.hintLevel,
        mistakeCategory: data.response.mistakeCategory,
        interactionId: data.interactionId,
      },
    ]);
  }

  useEffect(() => {
    if (autoExplainTrigger && autoExplainTrigger > 0 && exerciseId) {
      const timer = setTimeout(() => {
        void requestHint(1);
      }, 0);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoExplainTrigger]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput("");
    setError("");
    setLoading(true);

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userText },
      { role: "assistant", content: "" },
    ]);

    const res = await fetch("/api/tutor/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exerciseId,
        language,
        code,
        hintLevel,
        message: userText,
        stream: true,
      }),
    });

    if (!res.ok || !res.body) {
      const data = await res.json().catch(() => null);
      setLoading(false);
      setError(data?.error?.message || "Failed to contact tutor");
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const cleaned = line.replace(/^data:\s*/, "").trim();
        if (!cleaned) continue;
        try {
          const evt = JSON.parse(cleaned);
          if (evt.type === "meta") {
            setMessages((prev) => {
              const copy = [...prev];
              const last = copy[copy.length - 1];
              if (last?.role === "assistant") {
                copy[copy.length - 1] = {
                  ...last,
                  interactionId: evt.interactionId,
                  mistakeCategory: evt.mistakeCategory,
                  hintLevel: evt.hintLevel,
                };
              }
              return copy;
            });
          } else if (evt.type === "token") {
            setMessages((prev) => {
              const copy = [...prev];
              const last = copy[copy.length - 1];
              if (last?.role === "assistant") {
                copy[copy.length - 1] = {
                  ...last,
                  content: last.content + evt.text,
                };
              }
              return copy;
            });
          }
        } catch {
          // ignore malformed SSE chunk
        }
      }
    }

    setLoading(false);
  }

  async function handleRate(index: number, rating: "UP" | "DOWN") {
    const msg = messages[index];
    if (!msg?.interactionId) return;

    const res = await fetch("/api/tutor/rate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ interactionId: msg.interactionId, rating }),
    });
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m, i) => (i === index ? { ...m, rated: rating } : m))
      );
    }
  }

  return (
    <div className="flex flex-col h-full bg-surface">
      <div className="px-4 py-3 border-b border-border-subtle flex items-center justify-between bg-subtle/40">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-[var(--accent-primary)]" />
          <span className="text-sm font-semibold text-foreground">AI Tutor</span>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--accent-glow)] text-[var(--accent-primary)] border border-[var(--accent-primary)]/30">
            Socratic
          </span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-muted hover:text-foreground cursor-pointer p-1 rounded-lg hover:bg-subtle transition-colors"
            aria-label="Close AI Tutor"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {exerciseId && (
        <div className="px-4 py-2.5 border-b border-border-subtle space-y-2 bg-subtle/20">
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-muted">
            <span className="px-2 py-0.5 rounded-full bg-subtle border border-border-subtle">
              Using: {language}
            </span>
            {code && (
              <span className="px-2 py-0.5 rounded-full bg-subtle border border-border-subtle">
                Your code attached
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Lightbulb className="h-3.5 w-3.5 text-amber-500 shrink-0" />
            <span className="text-[11px] text-muted">Hints:</span>
            {([1, 2, 3] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                disabled={loading}
                onClick={() => requestHint(lvl)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                  hintLevel === lvl
                    ? "bg-amber-500/20 border border-amber-500/40 text-amber-500"
                    : "bg-subtle border border-border-subtle text-secondary hover:text-foreground"
                }`}
              >
                {lvl === 1 ? "L1: Nudge" : lvl === 2 ? "L2: Hint" : "L3: Concept"}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-xs text-muted leading-relaxed">
            Ask a question or click a Hint Ladder level. I&apos;ll guide you
            step by step without giving away the solution.
          </p>
        )}

        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-xl text-xs whitespace-pre-wrap leading-relaxed ${
              m.role === "user"
                ? "bg-[var(--accent-glow)] border border-[var(--accent-primary)]/30 text-foreground ml-6"
                : "bg-subtle border border-border-subtle text-foreground mr-4"
            }`}
          >
            {m.role === "assistant" && m.mistakeCategory && (
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30 font-medium">
                  {m.mistakeCategory} {m.hintLevel ? `· L${m.hintLevel}` : ""}
                </span>
                {m.interactionId && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleRate(idx, "UP")}
                      aria-label="Thumbs up"
                      className={`cursor-pointer ${
                        m.rated === "UP"
                          ? "text-emerald-500"
                          : "text-muted hover:text-emerald-500"
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate(idx, "DOWN")}
                      aria-label="Thumbs down"
                      className={`cursor-pointer ${
                        m.rated === "DOWN"
                          ? "text-rose-500"
                          : "text-muted hover:text-rose-500"
                      }`}
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
            {m.content ||
              (loading && m.role === "assistant" ? (
                <span className="inline-flex items-center gap-1 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-bounce" />
                </span>
              ) : (
                ""
              ))}
          </div>
        ))}

        {error && (
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs">
            {error}
          </div>
        )}
      </div>

      <form
        onSubmit={handleSend}
        className="p-3 border-t border-border-subtle flex items-center gap-2 bg-subtle/30"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about an error or concept..."
          className="flex-1 px-3 py-2 rounded-xl bg-surface border border-border-subtle text-xs text-foreground placeholder:text-muted focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="p-2 rounded-xl bg-brand-gradient hover:brightness-110 disabled:opacity-50 text-foreground cursor-pointer"
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
