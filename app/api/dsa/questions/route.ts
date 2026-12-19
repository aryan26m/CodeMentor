import { NextRequest, NextResponse } from "next/server";
import { loadLocalCatalog, type CatalogQuestion } from "@/lib/dsa-suggester";
import { connectDB } from "@/lib/db";
import { DsaQuestion } from "@/models";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const track = searchParams.get("track")?.toUpperCase();
  const sheet = searchParams.get("sheet")?.toUpperCase();
  const topic = searchParams.get("topic")?.toLowerCase();
  const pattern = searchParams.get("pattern")?.toLowerCase();
  const stage = searchParams.get("stage")?.toUpperCase();
  const difficulty = searchParams.get("difficulty")?.toUpperCase();
  const company = searchParams.get("company")?.toLowerCase();
  const q = searchParams.get("q")?.toLowerCase().trim();
  const limit = Math.min(250, Math.max(1, Number.parseInt(searchParams.get("limit") ?? "120", 10) || 120));

  let questions: CatalogQuestion[] = [];
  let notes = loadLocalCatalog().notes;
  let source: "mongodb" | "local-json" = "local-json";

  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      const filter: Record<string, unknown> = {};
      if (track === "DSA" || track === "LANGUAGE") filter.track = track;
      if (sheet && sheet !== "ALL") filter.sheetTags = sheet;
      if (topic && topic !== "all") filter.topic = new RegExp(`^${topic.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
      if (difficulty && ["EASY", "MEDIUM", "HARD"].includes(difficulty)) filter.difficulty = difficulty;
      if (stage && ["BEGINNER", "INTERMEDIATE", "ADVANCED", "PROFESSIONAL"].includes(stage)) {
        filter.learningStage = stage;
      }
      if (company) filter.companyTags = company;

      const docs = await DsaQuestion.find(filter)
        .sort({ orderRank: 1 })
        .limit(800)
        .lean();
      if (docs.length > 0) {
        questions = docs as unknown as CatalogQuestion[];
        source = "mongodb";
      }
    } catch {
      // Fallback cleanly to local JSON catalog
    }
  }

  if (questions.length === 0) {
    questions = loadLocalCatalog().questions;
    if (track === "DSA" || track === "LANGUAGE") {
      questions = questions.filter((item) => item.track === track);
    }
    if (sheet && sheet !== "ALL") {
      questions = questions.filter((item) => item.sheetTags.includes(sheet));
    }
    if (topic && topic !== "all") {
      questions = questions.filter((item) => item.topic.toLowerCase() === topic);
    }
    if (difficulty && ["EASY", "MEDIUM", "HARD"].includes(difficulty)) {
      questions = questions.filter((item) => item.difficulty === difficulty);
    }
    if (stage && ["BEGINNER", "INTERMEDIATE", "ADVANCED", "PROFESSIONAL"].includes(stage)) {
      questions = questions.filter((item) => item.learningStage === stage);
    }
    if (company) {
      questions = questions.filter((item) =>
        item.companyTags.some((c) => c.toLowerCase() === company)
      );
    }
  }

  // Build available patterns BEFORE filtering by pattern so the UI shows all pattern chips for the active topic!
  const patternCounts = new Map<string, number>();
  for (const item of questions) {
    const pats = item.patterns && item.patterns.length > 0 ? item.patterns : [item.pattern];
    for (const p of pats) {
      if (!p) continue;
      patternCounts.set(p, (patternCounts.get(p) ?? 0) + 1);
    }
  }
  const availablePatterns = Array.from(patternCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 18)
    .map(([name, count]) => ({ name, count }));

  if (pattern && pattern !== "all") {
    questions = questions.filter(
      (item) =>
        item.pattern.toLowerCase() === pattern ||
        (item.patterns ?? []).some((p) => p.toLowerCase() === pattern)
    );
  }

  if (q) {
    questions = questions.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.pattern.toLowerCase().includes(q) ||
        (item.patterns ?? []).some((p) => p.toLowerCase().includes(q)) ||
        item.topic.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
    );
  }

  // Always sort in standard Beginner -> Intermediate -> Advanced -> Professional progression
  questions = [...questions].sort((a, b) => {
    if (sheet && sheet !== "ALL") {
      const oa = a.sheetOrder?.[sheet] ?? 9999;
      const ob = b.sheetOrder?.[sheet] ?? 9999;
      if (oa !== ob) return oa - ob;
    }
    return (a.orderRank ?? 9999) - (b.orderRank ?? 9999);
  });

  const allLocal = loadLocalCatalog().questions;
  const topics = Array.from(new Set(allLocal.filter((x) => x.track === (track === "LANGUAGE" ? "LANGUAGE" : "DSA")).map((item) => item.topic))).sort();
  const sheets = [
    { id: "CP_31", label: "CP-31 Sheet (800 → 1400)" },
    { id: "GFG_CONCEPT_DEEP", label: "GFG Deep Concept Sheet" },
    { id: "STRIVER_SDE", label: "Striver SDE Sheet" },
    { id: "LOVE_BABBAR", label: "Love Babbar Sheet" },
    { id: "STRIVER_DP", label: "Striver DP Sheet" },
    { id: "STRIVER_A2Z", label: "Striver A2Z Sheet" },
    { id: "LANGUAGE_CORE", label: "Language Core Ladder (24)" },
  ];

  if (topic && topic !== "all") {
    notes = notes.filter((n) => n.topic.toLowerCase() === topic);
  }

  return NextResponse.json({
    source,
    totalMatched: questions.length,
    questions: questions.slice(0, limit),
    topics,
    sheets,
    availablePatterns,
    notes: notes.slice(0, 12),
  });
}
