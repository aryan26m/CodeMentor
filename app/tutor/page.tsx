import Link from "next/link";
import { getAuthSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { TutorDrawer } from "@/components/TutorDrawer";
import {
  Badge,
  Button,
  Card,
  PageContainer,
  SectionHeader,
} from "@/components/ui";
import { HelpCircle, Sparkles } from "lucide-react";

export default async function StandaloneTutorPage() {
  const session = await getAuthSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/tutor");
  }

  return (
    <PageContainer padding="md" className="flex-1 flex flex-col space-y-6">
      <SectionHeader
        title="AI Programming Tutor"
        subtitle="Ask programming questions, debug errors, or explore algorithms with Socratic guidance."
        badge={
          <Badge variant="primary">
            <Sparkles className="h-3 w-3" />
            {session.user.preferredLanguage || "python"}
          </Badge>
        }
        action={
          <Link href="/study?tab=quiz">
            <Button variant="secondary" size="sm">
              <HelpCircle className="h-4 w-4 text-indigo-400" />
              Quiz Me in Study Hub
            </Button>
          </Link>
        }
      />

      <Card className="flex-1 min-h-[560px] overflow-hidden flex flex-col">
        <TutorDrawer language={session.user.preferredLanguage} />
      </Card>
    </PageContainer>
  );
}
