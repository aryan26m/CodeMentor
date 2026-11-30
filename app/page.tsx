import Link from "next/link";

const FAQS = [
  {
    q: "Does the AI grade my code?",
    a: "Never. Correctness is decided exclusively by deterministic test cases running inside isolated Docker containers. The AI Tutor only explains mistakes and gives Socratic hints.",
  },
  {
    q: "Will the AI Tutor just give me the answer?",
    a: "No. It uses a 3-level hint ladder (Nudge -> Targeted Hint -> Different Worked Example) plus a server-side solution-leak checker to ensure you learn by solving.",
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

export default function HomePage() {
  return (
    <main className="flex-1 flex flex-col">
      {/* Hero */}
      <section className="px-6 py-20 text-center max-w-4xl mx-auto">
        <p className="text-xs uppercase tracking-widest text-indigo-400 font-semibold mb-4">
          AI Programming Learning Platform
        </p>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-6">
          Learn to code with a{" "}
          <span className="text-indigo-400">deterministic judge</span> and a{" "}
          <span className="text-emerald-400">Socratic AI tutor</span>.
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-8">
          Structured programming courses, isolated Docker code execution,
          hint-first AI explanations that never leak the solution, and a
          transparent rule-based recommendation engine.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/register"
            className="px-6 py-3 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white font-semibold transition-colors"
          >
            Start Learning Free
          </Link>
          <Link
            href="/courses"
            className="px-6 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-medium transition-colors"
          >
            Browse Courses
          </Link>
        </div>
      </section>

      {/* Core Features */}
      <section className="px-6 py-12 max-w-6xl w-full mx-auto">
        <div className="grid sm:grid-cols-3 gap-5">
          <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800">
            <h2 className="font-semibold text-white mb-2">
              1. Deterministic Docker Judge
            </h2>
            <p className="text-sm text-slate-400">
              Every submission runs in an ephemeral, network-disabled,
              non-root Docker container with CPU, memory, PID, and timeout caps.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800">
            <h2 className="font-semibold text-white mb-2">
              2. Socratic AI Tutor
            </h2>
            <p className="text-sm text-slate-400">
              Analyzes your failing test output and code with a 3-level hint
              ladder and a leak checker so you never get spoiled.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800">
            <h2 className="font-semibold text-white mb-2">
              3. Adaptive Recommendations
            </h2>
            <p className="text-sm text-slate-400">
              Tracks topic mastery (0-100), streaks, and recurring mistake
              categories to recommend what to study next—and why.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-6 py-12 max-w-5xl w-full mx-auto">
        <h2 className="text-2xl font-bold text-white text-center mb-8">
          How It Works
        </h2>
        <div className="grid sm:grid-cols-4 gap-4 text-center">
          {[
            ["1. Pick a Track", "Take the placement quiz or choose a course."],
            ["2. Write & Run", "Code in the Monaco IDE and test against samples."],
            ["3. Learn from Mistakes", "Use the Hint Ladder when tests fail."],
            ["4. Master & Advance", "Watch topic mastery unlock new challenges."],
          ].map(([title, desc]) => (
            <div
              key={title}
              className="p-5 rounded-xl bg-slate-900/40 border border-slate-800"
            >
              <h3 className="font-semibold text-indigo-300 text-sm mb-1">
                {title}
              </h3>
              <p className="text-xs text-slate-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="px-6 py-12 max-w-4xl w-full mx-auto space-y-4">
        <h2 className="text-2xl font-bold text-white text-center mb-6">
          Frequently Asked Questions
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {FAQS.map((item) => (
            <div
              key={item.q}
              className="p-5 rounded-xl bg-slate-900/60 border border-slate-800"
            >
              <h3 className="font-semibold text-white text-sm mb-1.5">
                {item.q}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mt-auto border-t border-slate-800/80 py-6 px-6 text-center text-xs text-slate-500">
        CodeMentor AI · Final Year Major Project · Built with Next.js, MongoDB,
        Docker &amp; Socratic AI
      </footer>
    </main>
  );
}
