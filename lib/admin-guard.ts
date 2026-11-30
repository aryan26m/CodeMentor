import { getAuthSession } from "@/lib/auth";
import { apiError } from "@/lib/api-response";

export async function requireAdminApi() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return {
      error: apiError("UNAUTHORIZED", "Authentication required", 401),
      session: null,
    };
  }
  if (session.user.role !== "ADMIN") {
    return {
      error: apiError("FORBIDDEN", "Admin access required", 403),
      session: null,
    };
  }
  return { error: null, session };
}
