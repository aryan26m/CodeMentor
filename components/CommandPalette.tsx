"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { useTheme } from "@/components/ThemeProvider";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BookOpen,
  Bot,
  Code2,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  Moon,
  Palette,
  PlayCircle,
  Search,
  Sparkles,
  Sun,
  User,
} from "lucide-react";
import { MOTION_TIMING } from "@/lib/motion";

interface SearchResult {
  courses: { id: string; title: string; slug: string; difficulty?: string }[];
  exercises: { id: string; title: string; difficulty?: string }[];
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const QUICK_PAGES = [
  { label: "Course Catalogue", href: "/courses", icon: BookOpen },
  { label: "Study Hub (Video Lectures)", href: "/study", icon: PlayCircle },
  { label: "AI Tutor", href: "/tutor", icon: Bot },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Classrooms", href: "/classrooms", icon: GraduationCap },
  { label: "Certificates", href: "/certificates", icon: Award },
  { label: "Pricing & Plans", href: "/pricing", icon: CreditCard },
  { label: "Profile & Settings", href: "/profile", icon: User },
  { label: "Design System", href: "/design-system", icon: Palette },
];

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<SearchResult>({
    courses: [],
    exercises: [],
  });
  const [loading, setLoading] = React.useState(false);

  // Global Cmd+K / Ctrl+K shortcut
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  // Debounced live search against /api/search
  React.useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      fetch(`/api/search?q=${encodeURIComponent(trimmed)}`)
        .then((r) => (r.ok ? r.json() : { courses: [], exercises: [] }))
        .then((data) => {
          if (active) {
            setResults({
              courses: data.courses ?? [],
              exercises: data.exercises ?? [],
            });
          }
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, open]);

  function navigate(href: string) {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={MOTION_TIMING.spring}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-border-strong bg-[var(--bg-glass)] backdrop-blur-xl shadow-[var(--shadow-elevated)]"
          >
            <Command className="w-full" shouldFilter={true}>
              <div className="flex items-center gap-3 border-b border-border-subtle px-4">
                <Search className="h-4 w-4 text-muted shrink-0" />
                <Command.Input
                  autoFocus
                  value={query}
                  onValueChange={(val) => {
                    setQuery(val);
                    if (val.trim().length < 2) {
                      setResults({ courses: [], exercises: [] });
                      setLoading(false);
                    }
                  }}
                  placeholder="Search courses, exercises, pages, or actions..."
                  className="h-12 w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
                />
                <kbd className="hidden sm:inline-flex items-center rounded-md border border-border-subtle bg-subtle px-1.5 py-0.5 text-[10px] font-mono text-muted">
                  ESC
                </kbd>
              </div>

              <Command.List className="max-h-80 overflow-y-auto p-2 space-y-1">
                <Command.Empty className="py-8 text-center text-sm text-muted">
                  {loading ? "Searching..." : "No matching courses, exercises, or commands."}
                </Command.Empty>

                {results.courses.length > 0 && (
                  <Command.Group
                    heading="Courses"
                    className="px-2 py-1.5 text-xs font-medium text-muted"
                  >
                    {results.courses.map((c) => (
                      <Command.Item
                        key={`course-${c.id}`}
                        value={`course ${c.title}`}
                        onSelect={() => navigate(`/courses/${c.slug}`)}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-foreground cursor-pointer aria-selected:bg-[var(--accent-glow)] aria-selected:text-[var(--accent-primary)]"
                      >
                        <span className="flex items-center gap-2.5">
                          <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" />
                          {c.title}
                        </span>
                        {c.difficulty && (
                          <span className="text-[11px] font-mono text-muted">
                            {c.difficulty}
                          </span>
                        )}
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {results.exercises.length > 0 && (
                  <Command.Group
                    heading="Exercises"
                    className="px-2 py-1.5 text-xs font-medium text-muted"
                  >
                    {results.exercises.map((ex) => (
                      <Command.Item
                        key={`ex-${ex.id}`}
                        value={`exercise ${ex.title}`}
                        onSelect={() => navigate(`/practice/${ex.id}`)}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-foreground cursor-pointer aria-selected:bg-[var(--accent-glow)] aria-selected:text-[var(--accent-primary)]"
                      >
                        <span className="flex items-center gap-2.5">
                          <Code2 className="h-4 w-4 text-emerald-400" />
                          {ex.title}
                        </span>
                        {ex.difficulty && (
                          <span className="text-[11px] font-mono text-muted">
                            {ex.difficulty}
                          </span>
                        )}
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                <Command.Group
                  heading="Navigate"
                  className="px-2 py-1.5 text-xs font-medium text-muted"
                >
                  {QUICK_PAGES.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Command.Item
                        key={item.href}
                        value={item.label}
                        onSelect={() => navigate(item.href)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-secondary cursor-pointer aria-selected:bg-[var(--accent-glow)] aria-selected:text-foreground"
                      >
                        <Icon className="h-4 w-4 text-muted" />
                        {item.label}
                      </Command.Item>
                    );
                  })}
                </Command.Group>

                <Command.Group
                  heading="Quick Actions"
                  className="px-2 py-1.5 text-xs font-medium text-muted"
                >
                  <Command.Item
                    value="Ask AI Tutor"
                    onSelect={() => navigate("/tutor")}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-secondary cursor-pointer aria-selected:bg-[var(--accent-glow)] aria-selected:text-foreground"
                  >
                    <Sparkles className="h-4 w-4 text-violet-400" />
                    Ask AI Tutor
                  </Command.Item>
                  <Command.Item
                    value="Toggle color theme dark light"
                    onSelect={() => {
                      setTheme(resolvedTheme === "dark" ? "light" : "dark");
                      onOpenChange(false);
                    }}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-secondary cursor-pointer aria-selected:bg-[var(--accent-glow)] aria-selected:text-foreground"
                  >
                    {resolvedTheme === "dark" ? (
                      <Sun className="h-4 w-4 text-amber-400" />
                    ) : (
                      <Moon className="h-4 w-4 text-[var(--accent-primary)]" />
                    )}
                    Switch to {resolvedTheme === "dark" ? "Light" : "Dark"} Theme
                  </Command.Item>
                </Command.Group>
              </Command.List>
            </Command>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
