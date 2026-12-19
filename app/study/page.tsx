import { StudyHubClient } from "@/components/StudyHubClient";
import { PageContainer } from "@/components/ui/PageContainer";

export default async function StudyPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; videoId?: string }>;
}) {
  const { tab, videoId } = await searchParams;
  const validTab =
    tab === "quiz" || tab === "flashcards" || tab === "analyzer"
      ? tab
      : "notes";

  return (
    <PageContainer padding="md">
      <StudyHubClient initialTab={validTab} initialVideoId={videoId} />
    </PageContainer>
  );
}
