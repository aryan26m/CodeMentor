"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Code2,
  Compass,
  GraduationCap,
  Rocket,
  Sparkles,
  Target,
  Timer,
} from "lucide-react";
import { toast } from "sonner";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  MotionPage,
  PageContainer,
  ProgressBar,
} from "@/components/ui";
import { cn } from "@/lib/utils";

type LearnerRole =
  | "COLLEGE_STUDENT"
  | "PROFESSIONAL"
  | "SCHOOL_STUDENT"
  | "SELF_LEARNER";
type PrimaryGoal =
  | "DSA_INTERVIEWS"
  | "LEARN_LANGUAGE"
  | "COLLEGE_EXAMS"
  | "BUILD_PROJECTS";
type SkillLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
type PreferredLanguage = "python" | "cpp" | "javascript" | "java";

const ROLE_OPTIONS: Array<{
  id: LearnerRole;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "COLLEGE_STUDENT",
    title: "College Student",
    desc: "Preparing for semesters, placements, and internships",
    icon: GraduationCap,
  },
  {
    id: "PROFESSIONAL",
    title: "Working Professional",
    desc: "Upskilling or preparing for product-company interviews",
    icon: Briefcase,
  },
  {
    id: "SCHOOL_STUDENT",
    title: "School / First-Time Coder",
    desc: "Starting coding fundamentals from scratch",
    icon: BookOpen,
  },
  {
    id: "SELF_LEARNER",
    title: "Self-Learner / Switcher",
    desc: "Learning independently at your own pace",
    icon: Compass,
  },
];

const SKILL_OPTIONS: Array<{ id: SkillLevel; title: string; desc: string }> = [
  {
    id: "BEGINNER",
    title: "Beginner",
    desc: "New to coding or DSA · 40 / 65 / 90m expected solve pace",
  },
  {
    id: "INTERMEDIATE",
    title: "Intermediate",
    desc: "Comfortable with loops, arrays & basic recursion · 25 / 40 / 60m pace",
  },
  {
    id: "ADVANCED",
    title: "Advanced",
    desc: "Solving Medium/Hard problems & optimizing · 15 / 25 / 45m pace",
  },
];

const GOAL_OPTIONS: Array<{
  id: PrimaryGoal;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "DSA_INTERVIEWS",
    title: "DSA & Interviews",
    desc: "Striver SDE, Love Babbar, DP & company-wise sheets",
    icon: Target,
  },
  {
    id: "LEARN_LANGUAGE",
    title: "Learn a Language",
    desc: "Master syntax, data structures & clean coding patterns",
    icon: Code2,
  },
  {
    id: "COLLEGE_EXAMS",
    title: "College Exams & Labs",
    desc: "Strong fundamentals, concept notes & guided hints",
    icon: BookOpen,
  },
  {
    id: "BUILD_PROJECTS",
    title: "Build Real Projects",
    desc: "Practical problem solving and engineering fluency",
    icon: Rocket,
  },
];

const LANGUAGE_OPTIONS: Array<{ id: PreferredLanguage; title: string; tag: string }> = [
  { id: "python", title: "Python 3", tag: "Best for beginners & fast DSA" },
  { id: "cpp", title: "C++ 17", tag: "Popular for competitive DSA" },
  { id: "javascript", title: "JavaScript", tag: "Great for web & interviews" },
  { id: "java", title: "Java 21", tag: "Common in enterprise & campus" },
];

const DAILY_GOALS = [30, 45, 60, 90, 120];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = React.useState(1);
  const totalSteps = 4;

  const [learnerRole, setLearnerRole] = React.useState<LearnerRole>("COLLEGE_STUDENT");
  const [skillLevel, setSkillLevel] = React.useState<SkillLevel>("BEGINNER");
  const [primaryGoal, setPrimaryGoal] = React.useState<PrimaryGoal>("DSA_INTERVIEWS");
  const [preferredLanguage, setPreferredLanguage] =
    React.useState<PreferredLanguage>("python");
  const [dailyGoalMinutes, setDailyGoalMinutes] = React.useState<number>(45);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/profile/onboarding")
      .then((res) => {
        if (res.status === 401) {
          toast.info("Please sign in to save your preferences.");
          router.replace("/login");
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((data) => {
        if (!data) return;
        if (data.learnerRole) setLearnerRole(data.learnerRole);
        if (data.skillLevel) setSkillLevel(data.skillLevel);
        if (data.primaryGoal) setPrimaryGoal(data.primaryGoal);
        if (data.preferredLanguage) setPreferredLanguage(data.preferredLanguage);
        if (data.dailyGoalMinutes) setDailyGoalMinutes(data.dailyGoalMinutes);
      })
      .catch(() => {});
  }, [router]);

  async function handleFinish() {
    setSaving(true);
    try {
      const res = await fetch("/api/profile/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learnerRole,
          primaryGoal,
          skillLevel,
          preferredLanguage,
          dailyGoalMinutes,
        }),
      });
      if (!res.ok) {
        if (res.status === 401) {
          toast.error("Your session expired. Please sign in again.");
          router.push("/login");
          return;
        }
        const err = await res.json().catch(() => ({}));
        toast.error(err?.error?.message || "Could not save preferences");
        setSaving(false);
        return;
      }
      toast.success("Your CodeMentor workspace is personalized!");
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast.error("Network error while saving preferences");
      setSaving(false);
    }
  }

  return (
    <MotionPage className="flex-1 py-10">
      <PageContainer className="max-w-2xl space-y-6">
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            Step {step} of {totalSteps}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Personalize your CodeMentor journey
          </h1>
          <p className="text-sm text-muted-foreground">
            Answer a few quick questions so your dashboard, pacing, and AI Decision Tree
            suggestions match you. You can change these anytime.
          </p>
          <ProgressBar value={(step / totalSteps) * 100} className="mt-3" />
        </div>

        <Card elevation="elevated">
          <CardHeader>
            <CardTitle className="text-lg">
              {step === 1 && "Which best describes you?"}
              {step === 2 && "What is your current coding & DSA level?"}
              {step === 3 && "What is your primary goal right now?"}
              {step === 4 && "Pick your language & daily practice target"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {step === 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ROLE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = learnerRole === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLearnerRole(opt.id)}
                      className={cn(
                        "text-left rounded-xl border p-4 transition space-y-1.5",
                        active
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "hover:bg-subtle"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <Icon className={cn("h-5 w-5", active ? "text-primary" : "text-muted-foreground")} />
                        {active && <CheckCircle2 className="h-4 w-4 text-primary" />}
                      </div>
                      <p className="font-semibold text-sm">{opt.title}</p>
                      <p className="text-xs text-muted-foreground">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                {SKILL_OPTIONS.map((opt) => {
                  const active = skillLevel === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSkillLevel(opt.id)}
                      className={cn(
                        "w-full text-left rounded-xl border p-4 transition flex items-center justify-between gap-3",
                        active
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "hover:bg-subtle"
                      )}
                    >
                      <div>
                        <p className="font-semibold text-sm">{opt.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{opt.desc}</p>
                      </div>
                      {active && <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {GOAL_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = primaryGoal === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPrimaryGoal(opt.id)}
                      className={cn(
                        "text-left rounded-xl border p-4 transition space-y-1.5",
                        active
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "hover:bg-subtle"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <Icon className={cn("h-5 w-5", active ? "text-primary" : "text-muted-foreground")} />
                        {active && <CheckCircle2 className="h-4 w-4 text-primary" />}
                      </div>
                      <p className="font-semibold text-sm">{opt.title}</p>
                      <p className="text-xs text-muted-foreground">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const active = preferredLanguage === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPreferredLanguage(opt.id)}
                        className={cn(
                          "text-left rounded-xl border p-3.5 transition flex items-center justify-between",
                          active
                            ? "border-primary bg-primary/5 ring-1 ring-primary"
                            : "hover:bg-subtle"
                        )}
                      >
                        <div>
                          <p className="font-semibold text-sm">{opt.title}</p>
                          <p className="text-xs text-muted-foreground">{opt.tag}</p>
                        </div>
                        {active && <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <Timer className="h-3.5 w-3.5" />
                    Daily Practice Goal
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {DAILY_GOALS.map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setDailyGoalMinutes(mins)}
                        className={cn(
                          "px-3.5 py-2 rounded-lg border text-xs font-medium transition",
                          dailyGoalMinutes === mins
                            ? "border-primary bg-primary text-primary-foreground"
                            : "hover:bg-subtle"
                        )}
                      >
                        {mins} min / day
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t">
              <Button
                variant="ghost"
                onClick={() => (step === 1 ? router.push("/dashboard") : setStep((s) => s - 1))}
              >
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                {step === 1 ? "Skip for now" : "Back"}
              </Button>

              {step < totalSteps ? (
                <Button onClick={() => setStep((s) => s + 1)}>
                  Next
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              ) : (
                <Button onClick={handleFinish} disabled={saving}>
                  {saving ? "Saving..." : "Finish & Go to Dashboard"}
                  <CheckCircle2 className="h-4 w-4 ml-1.5" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </PageContainer>
    </MotionPage>
  );
}
