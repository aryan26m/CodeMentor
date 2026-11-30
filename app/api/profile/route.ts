import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getAuthSession } from "@/lib/auth";
import {
  changePasswordSchema,
  updateProfileSchema,
} from "@/lib/validation/auth";
import {
  apiError,
  handleZodError,
  stripMongoOperators,
} from "@/lib/api-response";

export async function GET() {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    await connectDB();
    const user = await User.findById(session.user.id).lean();
    if (!user) {
      return apiError("NOT_FOUND", "User not found", 404);
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        plan: user.plan,
        preferredLanguage: user.preferredLanguage,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
        lastActiveAt: user.lastActiveAt,
      },
    });
  } catch (err) {
    console.error("Profile GET error:", err);
    return apiError("INTERNAL_ERROR", "Failed to fetch profile", 500);
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return apiError("BAD_REQUEST", "Invalid JSON body", 400);
    }

    const cleanBody = stripMongoOperators(rawBody) as Record<string, unknown>;
    await connectDB();

    // Password change flow
    if ("currentPassword" in cleanBody || "newPassword" in cleanBody) {
      const parsed = changePasswordSchema.parse(cleanBody);
      const user = await User.findById(session.user.id).select("+passwordHash");
      if (!user) {
        return apiError("NOT_FOUND", "User not found", 404);
      }

      const matches = await bcrypt.compare(
        parsed.currentPassword,
        user.passwordHash
      );
      if (!matches) {
        return apiError(
          "BAD_REQUEST",
          "Current password is incorrect",
          400
        );
      }

      user.passwordHash = await bcrypt.hash(parsed.newPassword, 12);
      await user.save();

      return NextResponse.json({ message: "Password updated successfully" });
    }

    // Profile info update flow
    const parsed = updateProfileSchema.parse(cleanBody);
    const updates: Record<string, unknown> = {};
    if (parsed.name !== undefined) updates.name = parsed.name;
    if (parsed.preferredLanguage !== undefined) {
      updates.preferredLanguage = parsed.preferredLanguage;
    }

    const updated = await User.findByIdAndUpdate(
      session.user.id,
      { $set: updates },
      { new: true }
    ).lean();

    if (!updated) {
      return apiError("NOT_FOUND", "User not found", 404);
    }

    return NextResponse.json({
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        role: updated.role,
        plan: updated.plan,
        preferredLanguage: updated.preferredLanguage,
      },
    });
  } catch (err) {
    if (err instanceof ZodError) {
      return handleZodError(err);
    }
    console.error("Profile PATCH error:", err);
    return apiError("INTERNAL_ERROR", "Failed to update profile", 500);
  }
}
