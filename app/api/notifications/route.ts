import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Notification } from "@/models/Notification";
import { getAuthSession } from "@/lib/auth";
import { apiError } from "@/lib/api-response";

export async function GET() {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    await connectDB();
    const notifications = await Notification.find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .limit(15)
      .lean();

    return NextResponse.json({
      notifications: notifications.map((n) => ({
        id: String(n._id),
        text: n.text,
        link: n.link,
        read: n.read,
        createdAt: n.createdAt,
      })),
      unreadCount: notifications.filter((n) => !n.read).length,
    });
  } catch (err) {
    console.error("GET /api/notifications error:", err);
    return apiError(
      "INTERNAL_ERROR",
      "Unable to load notifications right now.",
      500
    );
  }
}

export async function PATCH() {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return apiError("UNAUTHORIZED", "Authentication required", 401);
    }

    await connectDB();
    await Notification.updateMany(
      { userId: session.user.id, read: false },
      { $set: { read: true } }
    );

    return NextResponse.json({ markedAllRead: true });
  } catch (err) {
    console.error("PATCH /api/notifications error:", err);
    return apiError(
      "INTERNAL_ERROR",
      "Unable to update notifications right now.",
      500
    );
  }
}
