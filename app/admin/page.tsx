import { getAuthSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { BookOpen, BarChart3, Shield, Users } from "lucide-react";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  PageContainer,
  SectionHeader,
} from "@/components/ui";

export default async function AdminPage() {
  const session = await getAuthSession();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  return (
    <PageContainer padding="md" className="space-y-8">
      <SectionHeader
        title="Admin Console"
        subtitle="Manage courses, topics, lessons, exercises, learners, and platform analytics."
        badge={
          <Badge variant="warning">
            <Shield className="h-3.5 w-3.5" />
            Admin Only
          </Badge>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-fr">
        <Link href="/admin/courses" className="block h-full">
          <Card interactive className="h-full">
            <CardHeader>
              <BookOpen className="h-6 w-6 text-amber-500 mb-2" />
              <CardTitle>Courses &amp; Curriculum</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted pt-0">
              Create, edit, publish, and reorder courses, topics, lessons, and
              exercises.
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/users" className="block h-full">
          <Card interactive className="h-full">
            <CardHeader>
              <Users className="h-6 w-6 text-indigo-400 mb-2" />
              <CardTitle>Learners &amp; Roles</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted pt-0">
              Inspect learner activity, streaks, roles, and subscription plans.
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/analytics" className="block h-full">
          <Card interactive className="h-full">
            <CardHeader>
              <BarChart3 className="h-6 w-6 text-emerald-500 mb-2" />
              <CardTitle>Analytics &amp; CSV</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted pt-0">
              Submission pass rates, AI tutor ratings, and cohort CSV exports.
            </CardContent>
          </Card>
        </Link>
      </div>
    </PageContainer>
  );
}
