import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";

export async function GET() {
  if (!process.env.MONGODB_URI) {
    return NextResponse.json(
      {
        status: "ok",
        database: "unconfigured",
        message:
          "Set MONGODB_URI in web/.env.local to connect to MongoDB Atlas or local MongoDB.",
      },
      { status: 200 }
    );
  }

  try {
    await connectDB();
    return NextResponse.json(
      { status: "ok", database: "connected" },
      { status: 200 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Database error";
    return NextResponse.json(
      { status: "error", database: "disconnected", message },
      { status: 500 }
    );
  }
}
