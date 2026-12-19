import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { RoadmapProgress } from "@/models";

const UpdateSchema = z.object({
  roadmapSlug: z.string().min(1),
  nodeId: z.string().min(1),
  status: z.enum(["NOT_STARTED", "LEARNING", "COMPLETED"]),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");

  if (!process.env.MONGODB_URI) {
    return NextResponse.json({ progress: {} });
  }

  try {
    await connectDB();
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!userId) return NextResponse.json({ progress: {} });

    if (slug) {
      const doc = await RoadmapProgress.findOne({ userId, roadmapSlug: slug }).lean();
      const mapObj = doc?.nodeStatuses ? Object.fromEntries(Object.entries(doc.nodeStatuses)) : {};
      return NextResponse.json({ roadmapSlug: slug, nodeStatuses: mapObj });
    }

    const docs = await RoadmapProgress.find({ userId }).lean();
    const all: Record<string, Record<string, string>> = {};
    for (const d of docs) {
      all[d.roadmapSlug] = d.nodeStatuses ? Object.fromEntries(Object.entries(d.nodeStatuses)) : {};
    }
    return NextResponse.json({ progress: all });
  } catch {
    return NextResponse.json({ progress: {} });
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = UpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      const session = await getServerSession(authOptions);
      const userId = (session?.user as { id?: string } | undefined)?.id;
      if (userId) {
        await RoadmapProgress.findOneAndUpdate(
          { userId, roadmapSlug: parsed.data.roadmapSlug },
          { $set: { [`nodeStatuses.${parsed.data.nodeId}`]: parsed.data.status } },
          { upsert: true, new: true }
        );
        return NextResponse.json({ saved: true, ...parsed.data });
      }
    } catch {
      // Non-fatal
    }
  }

  return NextResponse.json({ saved: false, ...parsed.data });
}
