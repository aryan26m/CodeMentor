import type { UserPlan } from "@/models/User";

export const PLAN_FEATURES: Record<
  UserPlan,
  {
    dailyAiLimit: number | "Unlimited";
    certificates: boolean;
    advancedAnalytics: boolean;
    classrooms: boolean;
  }
> = {
  FREE: {
    dailyAiLimit: Number(process.env.FREE_PLAN_DAILY_AI_LIMIT ?? 15),
    certificates: false,
    advancedAnalytics: false,
    classrooms: false,
  },
  PRO: {
    dailyAiLimit: "Unlimited",
    certificates: true,
    advancedAnalytics: true,
    classrooms: false,
  },
  INSTITUTION: {
    dailyAiLimit: "Unlimited",
    certificates: true,
    advancedAnalytics: true,
    classrooms: true,
  },
};

export function hasPlanAccess(
  currentPlan: UserPlan,
  allowedPlans: UserPlan[]
): boolean {
  return allowedPlans.includes(currentPlan);
}
