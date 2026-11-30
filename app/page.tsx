import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Compass,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import { HeroLiveDemo } from "@/components/HeroLiveDemo";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  PageContainer,
  SectionHeader,
} from "@/components/ui";

const FAQS = [
  {
    q: "Does the AI grade my code?",
    a: "Never. Correctness is decided exclusively by deterministic test cases running inside isolated Docker containers. The AI Tutor only explains mistakes and gives Socratic hints.",
  },
  {
    q: "Will the AI Tutor just give me the answer?",
    a: "No. It uses a 3-level hint ladder (Nudge -> Targeted Hint -> Concept) plus a server-side solution-leak checker to ensure you learn by solving.",
  },
  {
    q: "Which programming languages are supported?",
    a: "Python 3, JavaScript (Node.js), C++ 17, and Java 21 are supported out of the box.",
  },
  {
    q: "How are recommendations calculated?",
    a: "A transparent rule-based engine combines your test accuracy, first-try rate, hint usage, and time efficiency into a 0-100 topic mastery score and explains why each next step is suggested.",
  },
];

const STATS = [
  { label: "Sandboxed Languages", value: "4" },
  { label: "Hint Ladder Levels", value: "3" },
  { label: "Solution Leaks", value: "0%" },
  { label: "Deterministic Grading", value: "100%" },
];

export default function HomePage() {
  return (
    <main className="flex-1 flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border-subtle bg-grid-faint">
        <PageContainer padding="md" className="text-center space-y-8">
          <div className="space-y-5 max-w-3xl mx-auto">
            <Badge variant="primary" className="mx-auto">
              <Sparkles className="h-3.5 w-3.5" />
              AI Programming Learning Platform
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
              Learn to code with a{" "}
              <span className="text-brand-gradient">deterministic judge</span>{" "}
              and a Socratic AI tutor.
            </h1>
            <p className="text-base sm:text-lg text-muted max-w-2xl mx-auto leading-relaxed">
              Structured programming courses, isolated Docker code execution,
              hint-first AI explanations that never leak the solution, and a
              transparent rule-based recommendation engine.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/register">
                <Button variant="primary" size="lg">
                  Start Learning Free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/courses">
                <Button variant="secondary" size="lg">
                  Browse Courses
                </Button>
              </Link>
            </div>
          </div>

          <div className="max-w-4xl mx-auto pt-4">
            <HeroLiveDemo />
          </div>
        </PageContainer>
      </section>

      {/* Stats Strip */}
      <section className="border-b border-border-subtle bg-surface/50">
        <PageContainer className="py-8 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {STATS.map((s) => (
            <div key={s.label} className="space-y-1">
              <p className="text-2xl sm:text-3xl font-bold font-mono text-brand-gradient">
                {s.value}
              </p>
              <p className="text-xs text-muted">{s.label}</p>
            </div>
          ))}
        </PageContainer>
      </section>

      {/* Core Features */}
      <PageContainer padding="md" className="space-y-16">
        <section className="space-y-6">
          <SectionHeader
            as="h2"
            title="Built for Genuine Mastery"
            subtitle="Every layer is engineered to help you think through problems rather than copy-paste answers."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-fr">
            <Card interactive className="h-full">
              <CardHeader>
                <div className="h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-2">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <CardTitle>1. Deterministic Docker Judge</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted leading-relaxed pt-0">
                Every submission runs in an ephemeral, network-disabled,
                non-root Docker container with strict CPU, memory, PID, and
                timeout caps.
              </CardContent>
            </Card>

            <Card interactive className="h-full">
              <CardHeader>
                <div className="h-10 w-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-2">
                  <Bot className="h-5 w-5" />
                </div>
                <CardTitle>2. Socratic AI Tutor</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted leading-relaxed pt-0">
                Analyzes your failing test output and code with a 3-level hint
                ladder and a server-side leak checker so you never get spoiled.
              </CardContent>
            </Card>

            <Card interactive className="h-full">
              <CardHeader>
                <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-2">
                  <Compass className="h-5 w-5" />
                </div>
                <CardTitle>3. Adaptive Recommendations</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted leading-relaxed pt-0">
                Tracks topic mastery (0–100), streaks, and recurring mistake
                categories to recommend what to study next—and explain why.
              </CardContent>
            </Card>
          </div>
        </section>

        {/* How It Works */}
        <section className="space-y-6">
          <SectionHeader
            as="h2"
            title="How It Works"
            subtitle="Four focused steps from picking a track to verified mastery."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-fr">
            {[
              ["1. Pick a Track", "Take the placement quiz or choose a structured course."],
              ["2. Write & Run", "Code in the Monaco IDE and test against sample cases."],
              ["3. Learn from Mistakes", "Use the 3-level Hint Ladder when tests fail."],
              ["4. Master & Advance", "Watch topic mastery unlock new challenges & certificates."],
            ].map(([title, desc]) => (
              <Card key={title} className="h-full">
                <CardHeader>
                  <Terminal className="h-4 w-4 text-indigo-400 mb-1" />
                  <CardTitle className="text-base">{title}</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted leading-relaxed pt-0">
                  {desc}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="space-y-6">
          <SectionHeader as="h2" title="Frequently Asked Questions" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 auto-rows-fr">
            {FAQS.map((item) => (
              <Card key={item.q} className="h-full">
                <CardHeader>
                  <CardTitle className="text-base">{item.q}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted leading-relaxed pt-0">
                  {item.a}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </PageContainer>
    </main>
  );
}
