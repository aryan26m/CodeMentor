"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Compass,
  Download,
  Flame,
  HelpCircle,
  Sparkles,
  Target,
  Timer,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  MotionPage,
  PageContainer,
  ProgressBar,
  RingProgress,
  SectionHeader,
  Select,
  Skeleton,
  StatCard,
} from "@/components/ui";
import { cn } from "@/lib/utils";

const DashboardCharts = dynamic(
  () => import("@/components/DashboardCharts").then((m) => m.DashboardCharts),
  {
    ssr: false,
    loading: () => <Skeleton className="h-72 w-full" />,
  }
);

interface LearnerDashboardData {
  onboarding?: {
    onboardingCompleted: boolean;
    learnerRole: string | null;
    primaryGoal: string | null;
    skillLevel: string;
    preferredLanguage: string;
    dailyGoalMinutes: number;
  };
  summary: {
    coursesEnrolled: number;
    exercisesSolved: number;
    overallAccuracy: number;
    totalActiveMinutes: number;
    currentStreak: number;
    longestStreak: number;
  };
  mlStrugglePrediction?: {
    probability: number;
    riskPercent: number;
    label: "AT_RISK" | "MODERATE" | "ON_TRACK";
    topFactors: string[];
    modelInfo: {
      algorithm: string;
      version: string;
      accuracy: number;
      f1Score: number;
      datasetSize: number;
    };
  };
  topicStats: {
    topicId: string;
    topic: string;
    mastery: number;
    accuracy: number;
  }[];
  weakTopics: { topicId: string; topic: string; mastery: number }[];
  difficultyBreakdown: { name: string; value: number }[];
  activityDays: { date: string; count: number }[];
  recentSubmissions: {
    id: string;
    exerciseId: string;
    exerciseTitle: string;
    language: string;
    verdict: string;
    score: number;
  }[];
  badges: { code: string; name: string; description: string }[];
}

interface RecommendationItem {
  type: string;
  title: string;
  href: string;
  reasonText: string;
}

export default function LearnerDashboardPage() {
  const [data, setData] = React.useState<LearnerDashboardData | null>(null);
  const [recs, setRecs] = React.useState<RecommendationItem[]>([]);
  const [studyStats, setStudyStats] = React.useState({
    notesCount: 0,
    quizzesCount: 0,
    quizAvg: 0,
  });
  const [dailyGoal, setDailyGoal] = React.useState<number>(() => {
    if (typeof window === "undefined") return 2;
    const saved = Number(localStorage.getItem("cm_daily_goal"));
    return saved >= 1 && saved <= 5 ? saved : 2;
  });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/dashboard/learner").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/recommendations").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/study/notes").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/study/quiz").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([dash, recData, notesData, quizData]) => {
        if (!active) return;
        setData(dash);
        setRecs(recData?.recommendations ?? []);
        setStudyStats({
          notesCount: notesData?.notes?.length ?? 0,
          quizzesCount: quizData?.stats?.totalAttempts ?? 0,
          quizAvg: quizData?.stats?.averageScore ?? 0,
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function exportCsv() {
    if (!data) return;
    const rows = [
      ["Topic", "Mastery %", "Accuracy %"],
      ...data.topicStats.map((t) => [t.topic, String(t.mastery), String(t.accuracy)]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "codementor-progress.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported progress CSV");
  }

  if (loading) {
    return (
      <PageContainer padding="md" className="space-y-8">
        <Skeleton className="h-14 w-72" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
        <Skeleton className="h-72 w-full" />
      </PageContainer>
    );
  }

  if (!data) {
    return (
      <PageContainer padding="md">
        <EmptyState
          icon={<Trophy className="h-6 w-6" />}
          title="Sign in to view your dashboard"
          description="Track your topic mastery, coding streaks, earned badges, and personalized next steps."
          action={
            <Link href="/login?callbackUrl=/dashboard">
              <Button variant="primary">Sign In</Button>
            </Link>
          }
        />
      </PageContainer>
    );
  }

  const xp =
    data.summary.exercisesSolved * 50 +
    data.summary.currentStreak * 15 +
    studyStats.quizzesCount * 20;
  const level = Math.floor(xp / 250) + 1;
  const levelProgress = Math.round(((xp % 250) / 250) * 100);
  const todayCount =
    data.activityDays[data.activityDays.length - 1]?.count ?? 0;
  const goalPct = Math.min(100, Math.round((todayCount / dailyGoal) * 100));

  return (
    <MotionPage>
      <PageContainer padding="md" className="space-y-10">
        <SectionHeader
          title="Your Progress"
          subtitle="Mastery, accuracy, streaks, XP level, and personalized next steps."
          badge={<Badge variant="primary">Level {level} · {xp} XP</Badge>}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={exportCsv}>
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              <Link href="/recommendations">
                <Button variant="primary" size="sm">
                  <Compass className="h-4 w-4" />
                  Recommendations
                </Button>
              </Link>
            </div>
          }
        />

        {/* Bento KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-fr">
          <StatCard
            label="Exercises Solved"
            value={data.summary.exercisesSolved}
            delta={`${data.summary.coursesEnrolled} courses enrolled`}
            deltaTone="positive"
            icon={<Trophy className="h-5 w-5" />}
          />
          <StatCard
            label="Overall Accuracy"
            value={`${data.summary.overallAccuracy}%`}
            delta={`${data.summary.totalActiveMinutes}m active coding`}
            icon={<Target className="h-5 w-5" />}
          />
          <StatCard
            label="Learning Streak"
            value={`${data.summary.currentStreak}d`}
            delta={`Best: ${data.summary.longestStreak} days`}
            deltaTone="positive"
            icon={<Flame className="h-5 w-5 text-amber-500" />}
          />
          <Card className="h-full">
            <CardContent className="p-6 flex items-center justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted">
                    Daily Goal
                  </span>
                  <Select
                    aria-label="Daily exercise goal"
                    value={String(dailyGoal)}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setDailyGoal(val);
                      try {
                        localStorage.setItem("cm_daily_goal", String(val));
                      } catch {}
                      toast.success(`Daily goal set to ${val} exercises/day`);
                    }}
                    className="h-7 text-xs w-20"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n}/day
                      </option>
                    ))}
                  </Select>
                </div>
                <p className="text-xs text-muted">
                  {todayCount} of {dailyGoal} done today
                </p>
                <ProgressBar value={levelProgress} label={`Level ${level}`} showValue />
              </div>
              <RingProgress value={goalPct} size={60} />
            </CardContent>
          </Card>
        </div>

        {/* Personalized Onboarding Alignment Card */}
        {data.onboarding && (
          <Card className="p-4 border-primary/20 bg-primary/5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-sm font-semibold">
                  {data.onboarding.onboardingCompleted
                    ? `Aligned for: ${(data.onboarding.learnerRole ?? "LEARNER").replaceAll("_", " ")} · ${(data.onboarding.primaryGoal ?? "DSA_INTERVIEWS").replaceAll("_", " ")}`
                    : "Personalize your CodeMentor dashboard"}
                </p>
                <p className="text-xs text-muted">
                  {data.onboarding.onboardingCompleted
                    ? `Level: ${data.onboarding.skillLevel} · Language: ${data.onboarding.preferredLanguage.toUpperCase()} · Daily target: ${data.onboarding.dailyGoalMinutes} min`
                    : "Tell us if you're a college student, professional, or self-learner so we tailor your sheets, pace & AI mentor."}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/dsa-practice">
                  <Button size="sm">Open DSA Practice</Button>
                </Link>
                <Link href="/onboarding">
                  <Button size="sm" variant="outline">
                    {data.onboarding.onboardingCompleted ? "Edit Goals" : "Start Setup"}
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        )}

        {/* ML Struggle Risk Predictor Card */}
        {data.mlStrugglePrediction && (
          <Card className="p-6 border-border">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      data.mlStrugglePrediction.label === "AT_RISK"
                        ? "error"
                        : data.mlStrugglePrediction.label === "MODERATE"
                          ? "warning"
                          : "success"
                    }
                  >
                    {data.mlStrugglePrediction.label === "AT_RISK"
                      ? "At-Risk"
                      : data.mlStrugglePrediction.label === "MODERATE"
                        ? "Moderate Risk"
                        : "On-Track"}
                  </Badge>
                  <span className="text-sm font-semibold text-foreground">
                    ML Struggle Risk Predictor: {data.mlStrugglePrediction.riskPercent}%
                  </span>
                </div>
                <p className="text-xs text-muted">
                  Trained {data.mlStrugglePrediction.modelInfo.algorithm} ·{" "}
                  {Math.round(data.mlStrugglePrediction.modelInfo.accuracy * 100)}% test
                  accuracy ({data.mlStrugglePrediction.modelInfo.datasetSize} samples)
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {data.mlStrugglePrediction.topFactors.map((factor, idx) => (
                  <span
                    key={idx}
                    className="rounded-md border border-border bg-surface-muted px-2.5 py-1 text-xs text-secondary"
                  >
                    {factor}
                  </span>
                ))}
              </div>
            </div>
          </Card>
        )}

        {/* AI Study Hub Banner */}
        <Card className="p-6 bg-gradient-to-r from-indigo-500/10 via-surface to-emerald-500/10 border-indigo-500/25 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <Badge variant="primary">AI Study Hub</Badge>
            <p className="text-sm text-secondary pt-1">
              Saved Lecture Notes:{" "}
              <strong className="text-foreground">{studyStats.notesCount}</strong>{" "}
              · Quizzes Taken:{" "}
              <strong className="text-foreground">{studyStats.quizzesCount}</strong>
              {studyStats.quizzesCount > 0 && (
                <span className="text-emerald-500 font-medium">
                  {" "}
                  ({studyStats.quizAvg}% avg)
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/study?tab=notes">
              <Button variant="secondary" size="sm">
                <BookOpen className="h-3.5 w-3.5" />
                Lecture Notes
              </Button>
            </Link>
            <Link href="/study?tab=quiz">
              <Button variant="primary" size="sm">
                <HelpCircle className="h-3.5 w-3.5" />
                Take AI Quiz
              </Button>
            </Link>
            <Link href="/study?tab=flashcards">
              <Button variant="outline" size="sm">
                Flashcards &amp; Big-O
              </Button>
            </Link>
          </div>
        </Card>

        {/* Up Next Recommendations */}
        {recs.length > 0 && (
          <section className="space-y-4">
            <SectionHeader
              as="h2"
              title="Up Next for You"
              subtitle="Adaptive next steps based on your recent test accuracy and mastery."
              badge={<Sparkles className="h-4 w-4 text-indigo-400" />}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
              {recs.slice(0, 3).map((rec, i) => (
                <Link key={i} href={rec.href} className="block h-full">
                  <Card interactive className="h-full">
                    <CardHeader>
                      <Badge variant="primary" className="w-fit text-[10px]">
                        {rec.type.replace(/_/g, " ")}
                      </Badge>
                      <CardTitle className="text-base pt-1">{rec.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <p className="text-xs text-muted leading-relaxed">
                        <strong className="text-secondary">Why?</strong>{" "}
                        {rec.reasonText}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Dynamically Imported Charts */}
        <DashboardCharts
          topicStats={data.topicStats}
          difficultyBreakdown={data.difficultyBreakdown}
        />

        {/* Activity Heatmap, Badges & Recent Submissions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Timer className="h-4 w-4 text-indigo-400" />
                35-Day Activity Heatmap
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2">
                {data.activityDays.map((d) => (
                  <div
                    key={d.date}
                    title={`${d.date}: ${d.count} submissions`}
                    className={cn(
                      "h-8 rounded-lg flex items-center justify-center text-[10px] font-mono border",
                      d.count === 0
                        ? "bg-subtle/50 border-border-subtle text-muted"
                        : d.count <= 2
                        ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-500"
                        : "bg-emerald-500 border-emerald-400 text-white font-semibold"
                    )}
                  >
                    {d.count > 0 ? d.count : ""}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-500" />
                Earned Badges
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.badges.length === 0 ? (
                <p className="text-xs text-muted">
                  Solve your first exercise to unlock your first badge!
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2.5">
                  {data.badges.map((b) => (
                    <div
                      key={b.code}
                      className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25"
                    >
                      <p className="text-xs font-semibold text-amber-500">
                        {b.name}
                      </p>
                      <p className="text-xs text-muted mt-0.5">{b.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="text-base">Recent Submissions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {data.recentSubmissions.length === 0 ? (
                <p className="text-xs text-muted">No submissions yet.</p>
              ) : (
                data.recentSubmissions.slice(0, 6).map((s) => (
                  <Link
                    key={s.id}
                    href={`/practice/${s.exerciseId}`}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-subtle/60 border border-border-subtle hover:border-indigo-500/40 text-xs transition-colors"
                  >
                    <span className="text-foreground truncate">
                      {s.exerciseTitle}
                    </span>
                    <Badge
                      variant={s.verdict === "PASSED" ? "success" : "error"}
                      className="text-[10px] shrink-0"
                    >
                      {s.score}%
                    </Badge>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </PageContainer>
    </MotionPage>
  );
}
