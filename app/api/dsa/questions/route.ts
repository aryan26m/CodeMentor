import { NextRequest, NextResponse } from "next/server";
import { loadLocalCatalog, type CatalogQuestion } from "@/lib/dsa-suggester";
import { connectDB } from "@/lib/db";
import { DsaQuestion } from "@/models";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const track = searchParams.get("track")?.toUpperCase();
  const sheet = searchParams.get("sheet")?.toUpperCase();
  const topic = searchParams.get("topic")?.toLowerCase();
  const difficulty = searchParams.get("difficulty")?.toUpperCase();
  const company = searchParams.get("company")?.toLowerCase();
  const q = searchParams.get("q")?.toLowerCase().trim();
  const limit = Math.min(200, Math.max(1, Number.parseInt(searchParams.get("limit") ?? "60", 10) || 60));

  let questions: CatalogQuestion[] = [];
  let notes = loadLocalCatalog().notes;
  let source: "mongodb" | "local-json" = "local-json";

  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      const filter: Record<string, unknown> = {};
      if (track === "DSA" || track === "LANGUAGE") filter.track = track;
      if (sheet && sheet !== "ALL") filter.sheetTags = sheet;
      if (topic && topic !== "all") filter.topic = new RegExp(`^${topic}$`, "i");
      if (difficulty && ["EASY", "MEDIUM", "HARD"].includes(difficulty)) filter.difficulty = difficulty;
      if (company) filter.companyTags = company;

      const docs = await DsaQuestion.find(filter).limit(500).lean();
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
    if (company) {
      questions = questions.filter((item) =>
        item.companyTags.some((c) => c.toLowerCase() === company)
      );
    }
  }

  if (q) {
    questions = questions.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.pattern.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
    );
  }

  // Sort sheet items by sheetOrder when a sheet filter is active
  if (sheet && sheet !== "ALL") {
    questions = [...questions].sort((a, b) => {
      const oa = a.sheetOrder?.[sheet] ?? 9999;
      const ob = b.sheetOrder?.[sheet] ?? 9999;
      return oa - ob;
    });
  }

  const allLocal = loadLocalCatalog().questions;
  const topics = Array.from(new Set(allLocal.map((item) => item.topic))).sort();
  const sheets = [
    { id: "STRIVER_SDE", label: "Striver SDE Sheet" },
    { id: "LOVE_BABBAR", label: "Love Babbar Sheet" },
    { id: "STRIVER_DP", label: "Striver DP Sheet" },
    { id: "STRIVER_A2Z", label: "Striver A2Z Sheet" },
    { id: "LANGUAGE_CORE", label: "Language Core Drills" },
  ];

  // Keep notes lightweight
  if (topic && topic !== "all") {
    notes = notes.filter((n) => n.topic.toLowerCase() === topic);
  }

  return NextResponse.json({
    source,
    totalMatched: questions.length,
    questions: questions.slice(0, limit),
    topics,
    sheets,
    notes: notes.slice(0, 12),
  });
}
