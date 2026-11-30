import { StudyHubClient } from "@/components/StudyHubClient";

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
    <main className="max-w-7xl w-full mx-auto px-6 py-10">
      <StudyHubClient initialTab={validTab} initialVideoId={videoId} />
    </main>
  );
}
