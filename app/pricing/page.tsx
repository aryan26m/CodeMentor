"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Check, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  MotionPage,
  PageContainer,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    id: "FREE" as const,
    name: "Free",
    monthly: 0,
    yearly: 0,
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
    monthly: 12,
    yearly: 9,
    popular: true,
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
    monthly: 49,
    yearly: 39,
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
  const [billing, setBilling] = React.useState<"monthly" | "yearly">("monthly");
  const [switching, setSwitching] = React.useState<string | null>(null);

  async function selectPlan(plan: "FREE" | "PRO" | "INSTITUTION") {
    if (!session?.user) {
      router.push("/login?callbackUrl=/pricing");
      return;
    }
    setSwitching(plan);
    const res = await fetch("/api/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    setSwitching(null);
    if (res.ok) {
      await update({ plan });
      toast.success(`Switched to ${plan} plan`, {
        description: "Feature-flagged demo simulation updated.",
      });
    }
  }

  return (
    <MotionPage>
      <PageContainer padding="md" className="space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <Badge variant="primary">
            <Sparkles className="h-3.5 w-3.5" />
            Simulated Demo Plans
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Simple, Transparent Plans
          </h1>
          <p className="text-sm sm:text-base text-muted">
            Switch between plans anytime to test Pro certificates and Institution classrooms (no payment required).
          </p>

          <div className="flex justify-center pt-2">
            <Tabs
              value={billing}
              onValueChange={(v) => setBilling(v as "monthly" | "yearly")}
              className="w-auto"
            >
              <TabsList>
                <TabsTrigger value="monthly">Monthly</TabsTrigger>
                <TabsTrigger value="yearly">
                  Yearly <Badge variant="success" className="ml-1 text-[10px]">Save 25%</Badge>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-fr">
          {PLANS.map((p) => {
            const isCurrent = session?.user?.plan === p.id;
            const price = billing === "monthly" ? p.monthly : p.yearly;

            return (
              <Card
                key={p.id}
                interactive
                className={cn(
                  "flex flex-col justify-between h-full",
                  p.popular && "border-indigo-500/60 shadow-[0_0_32px_-12px_rgba(99,102,241,0.4)]"
                )}
              >
                <div>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle>{p.name}</CardTitle>
                      {p.popular && <Badge variant="primary">Most Popular</Badge>}
                    </div>
                    <p className="text-xs text-muted">{p.subtitle}</p>
                    <div className="pt-4 flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-foreground font-mono">
                        ${price}
                      </span>
                      {price > 0 && (
                        <span className="text-xs text-muted">/month</span>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3 text-sm text-secondary">
                      {p.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </div>

                <CardFooter>
                  <Button
                    variant={p.popular ? "primary" : "secondary"}
                    className="w-full"
                    disabled={isCurrent}
                    loading={switching === p.id}
                    onClick={() => selectPlan(p.id)}
                  >
                    {isCurrent ? "Current Plan" : `Switch to ${p.name}`}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </PageContainer>
    </MotionPage>
  );
}
