import { NextResponse } from "next/server";
import { ZodError } from "zod";

export type ApiErrorCode =
  | "BAD_REQUEST"
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export function apiError(
  code: ApiErrorCode,
  message: string,
  status: number
) {
  return NextResponse.json({ error: { code, message } }, { status });
}

export function handleZodError(err: ZodError) {
  const first = err.issues[0];
  const path = first?.path?.length ? `${first.path.join(".")}: ` : "";
  return apiError(
    "VALIDATION_ERROR",
    `${path}${first?.message ?? "Invalid input"}`,
    400
  );
}

/**
 * Strips keys starting with "$" or containing "." from plain objects
 * to guard against MongoDB NoSQL operator injection.
 */
export function stripMongoOperators<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map(stripMongoOperators) as unknown as T;
  }
  if (input && typeof input === "object") {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (k.startsWith("$") || k.includes(".")) continue;
      clean[k] = stripMongoOperators(v);
    }
    return clean as T;
  }
  return input;
}
