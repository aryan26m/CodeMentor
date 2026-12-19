import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { registerSchema } from "@/lib/validation/auth";
import {
  apiError,
  handleZodError,
  stripMongoOperators,
} from "@/lib/api-response";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req.headers);
    const limit = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return apiError(
        "RATE_LIMITED",
        `Too many registration attempts. Try again in ${limit.retryAfterSeconds}s.`,
        429
      );
    }

    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return apiError("BAD_REQUEST", "Invalid JSON body", 400);
    }

    const cleanBody = stripMongoOperators(rawBody);
    const parsed = registerSchema.parse(cleanBody);

    await connectDB();

    const existing = await User.findOne({ email: parsed.email }).lean();
    if (existing) {
      return apiError(
        "CONFLICT",
        "An account with this email already exists",
        409
      );
    }

    const passwordHash = await bcrypt.hash(parsed.password, 12);

    const user = await User.create({
      name: parsed.name,
      email: parsed.email,
      passwordHash,
      role: "LEARNER", // Never accept role from client input
      plan: "FREE",
      preferredLanguage: parsed.preferredLanguage,
    });

    return NextResponse.json(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          plan: user.plan,
          preferredLanguage: user.preferredLanguage,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof ZodError) {
      return handleZodError(err);
    }
    console.error("Register error:", err);
    return apiError("INTERNAL_ERROR", "Failed to register user", 500);
  }
}
