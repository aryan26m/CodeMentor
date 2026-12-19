import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const PROTECTED_PAGES = [
  "/dashboard",
  "/profile",
  "/practice",
  "/tutor",
  "/recommendations",
  "/classrooms",
  "/certificates",
  "/admin",
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isAdminApi = pathname.startsWith("/api/admin");
  const isAdminPage = pathname.startsWith("/admin");
  const isProtectedPage = PROTECTED_PAGES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  if (!isAdminApi && !isProtectedPage) {
    return NextResponse.next();
  }

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token) {
    if (isAdminApi) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Authentication required" } },
        { status: 401 }
      );
    }
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if ((isAdminApi || isAdminPage) && token.role !== "ADMIN") {
    if (isAdminApi) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Admin access required" } },
        { status: 403 }
      );
    }
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/practice/:path*",
    "/tutor/:path*",
    "/recommendations/:path*",
    "/classrooms/:path*",
    "/certificates/:path*",
    "/admin/:path*",
    "/api/admin/:path*",
  ],
};
