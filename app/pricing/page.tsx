"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";

const PLANS = [
  {
    id: "FREE" as const,
    name: "Free",
    price: "$0",
    subtitle: "For self-paced learners",
    features: [
      "Access to all structured courses",
      "Docker-sandboxed code judge",
      "15 AI Tutor messages / day",
      "Progress dashboard & streaks",
    ],
  },
  {
    id: "PRO" as const,
    name: "Pro",
    price: "$12/mo",
    subtitle: "For serious interview & skill prep",
    features: [
      "Everything in Free",
      "Unlimited AI Tutor & Hint Ladder",
      "Verified PDF Course Certificates",
      "Priority adaptive insights",
    ],
  },
  {
    id: "INSTITUTION" as const,
    name: "Institution",
    price: "$49/mo",
    subtitle: "For classrooms & bootcamps",
    features: [
      "Everything in Pro",
      "Create classrooms with invite codes",
      "Assign exercises with deadlines",
      "Class-wide weakness & mistake reports",
    ],
  },
];

export default function PricingPage() {
  const { data: session, update } = useSession();
  const router = useRouter();
  const [switching, setSwitching] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  async function selectPlan(plan: "FREE" | "PRO" | "INSTITUTION") {
    if (!session?.user) {
      router.push("/login?callbackUrl=/pricing");
      return;
    }
    setSwitching(plan);
    setMsg("");
    const res = await fetch("/api/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    setSwitching(null);
    if (res.ok) {
      await update({ plan });
      setMsg(`Switched to ${plan} plan (feature-flagged demo simulation).`);
    }
  }

  return (
    <main className="max-w-5xl w-full mx-auto px-6 py-12 space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-white">Simple, Transparent Plans</h1>
        <p className="text-sm text-slate-400 mt-2">
          Simulated feature-flagged plans for project demonstration (no real payment required).
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm text-center">
          {msg}
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {PLANS.map((p) => {
          const isCurrent = session?.user?.plan === p.id;
          return (
            <div
              key={p.id}
              className={`p-6 rounded-2xl border flex flex-col justify-between ${
                p.id === "PRO"
                  ? "bg-slate-900 border-indigo-500/60"
                  : "bg-slate-900/60 border-slate-800"
              }`}
            >
              <div>
                <h2 className="text-lg font-semibold text-white">{p.name}</h2>
                <p className="text-xs text-slate-400">{p.subtitle}</p>
                <p className="text-3xl font-bold text-white mt-4">{p.price}</p>
                <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent || switching === p.id}
                onClick={() => selectPlan(p.id)}
                className={`mt-8 w-full py-2.5 rounded-lg text-sm font-semibold cursor-pointer ${
                  isCurrent
                    ? "bg-slate-800 text-slate-400 cursor-default"
                    : "bg-indigo-500 hover:bg-indigo-400 text-white"
                }`}
              >
                {isCurrent
                  ? "Current Plan"
                  : switching === p.id
                  ? "Switching..."
                  : `Switch to ${p.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </main>
  );
}
