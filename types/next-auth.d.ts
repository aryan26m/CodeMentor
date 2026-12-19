import "next-auth";
import "next-auth/jwt";
import type { SupportedLanguage, UserPlan, UserRole } from "@/models/User";

declare module "next-auth" {
  interface User {
    id: string;
    role: UserRole;
    plan: UserPlan;
    preferredLanguage: SupportedLanguage;
  }

  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: UserRole;
      plan: UserPlan;
      preferredLanguage: SupportedLanguage;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: UserRole;
    plan: UserPlan;
    preferredLanguage: SupportedLanguage;
  }
}
