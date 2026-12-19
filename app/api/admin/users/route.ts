import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-guard";
import { User } from "@/models/User";

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  await connectDB();
  const users = await User.find()
    .sort({ createdAt: -1 })
    .limit(100)
    .select("name email role plan preferredLanguage currentStreak lastActiveAt createdAt")
    .lean();

  return NextResponse.json({
    users: users.map((u) => ({
      id: String(u._id),
      name: u.name,
      email: u.email,
      role: u.role,
      plan: u.plan,
      preferredLanguage: u.preferredLanguage,
      currentStreak: u.currentStreak,
      lastActiveAt: u.lastActiveAt,
      createdAt: u.createdAt,
    })),
  });
}
