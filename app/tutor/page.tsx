import { getAuthSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { TutorDrawer } from "@/components/TutorDrawer";

export default async function StandaloneTutorPage() {
  const session = await getAuthSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/tutor");
  }

  return (
    <main className="max-w-4xl w-full mx-auto px-6 py-8 flex-1 flex flex-col">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-white">AI Programming Tutor</h1>
        <p className="text-sm text-slate-400">
          Ask general programming questions, debug concepts, or explore algorithms.
        </p>
      </div>
      <div className="flex-1 min-h-[540px] rounded-xl overflow-hidden border border-slate-800">
        <TutorDrawer language={session.user.preferredLanguage} />
      </div>
    </main>
  );
}
