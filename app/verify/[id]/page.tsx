import { connectDB } from "@/lib/db";
import { Certificate } from "@/models/Certificate";
import { User } from "@/models/User";
import { Course } from "@/models/Course";
import { CheckCircle2, XCircle } from "lucide-react";

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await connectDB();
  const cert = await Certificate.findOne({ verifyId: id }).lean();

  if (!cert) {
    return (
      <main className="max-w-xl mx-auto px-6 py-20 text-center space-y-3">
        <XCircle className="h-12 w-12 text-rose-400 mx-auto" />
        <h1 className="text-2xl font-bold text-white">Certificate Not Found</h1>
        <p className="text-sm text-slate-400">
          No certificate matches verification ID <code className="text-rose-300">{id}</code>.
        </p>
      </main>
    );
  }

  const [user, course] = await Promise.all([
    User.findById(cert.userId).select("name").lean(),
    Course.findById(cert.courseId).select("title difficulty").lean(),
  ]);

  return (
    <main className="max-w-xl mx-auto px-6 py-20 text-center">
      <div className="p-8 rounded-2xl bg-slate-900/80 border border-emerald-500/40 space-y-4">
        <CheckCircle2 className="h-12 w-12 text-emerald-400 mx-auto" />
        <p className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
          Verified Certificate
        </p>
        <h1 className="text-2xl font-bold text-white">
          {user?.name ?? "Learner"}
        </h1>
        <p className="text-sm text-slate-400">
          successfully completed{" "}
          <strong className="text-white">{course?.title ?? "Course"}</strong>
        </p>
        <p className="text-xs text-slate-500 font-mono">
          ID: {cert.verifyId} · Issued{" "}
          {new Date(cert.issuedAt).toLocaleDateString()}
        </p>
      </div>
    </main>
  );
}
