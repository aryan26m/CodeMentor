import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getAuthSession } from "@/lib/auth";
import { apiError, handleZodError } from "@/lib/api-response";

const planSchema = z.object({
  plan: z.enum(["FREE", "PRO", "INSTITUTION"]),
});

/**
 * Feature-flagged plan switcher (simulates subscription upgrades without real payments).
 */
export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const body = await req.json().catch(() => null);
    const { plan } = planSchema.parse(body);

    await connectDB();
    await User.findByIdAndUpdate(session.user.id, { $set: { plan } });

    return NextResponse.json({ plan });
  } catch (err) {
    if (err instanceof ZodError) return handleZodError(err);
    return apiError("INTERNAL_ERROR", "Failed to switch plan", 500);
  }
}
