import { connectDB } from "@/lib/db";
import { Certificate } from "@/models/Certificate";
import { User } from "@/models/User";
import { Course } from "@/models/Course";
import { CheckCircle2, XCircle } from "lucide-react";
import { Badge, Card, EmptyState, PageContainer } from "@/components/ui";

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
      <PageContainer padding="md" className="flex-1 flex items-center justify-center">
        <EmptyState
          icon={<XCircle className="h-6 w-6 text-rose-500" />}
          title="Certificate Not Found"
          description={`No certificate matches verification ID ${id}.`}
          className="w-full max-w-lg"
        />
      </PageContainer>
    );
  }

  const [user, course] = await Promise.all([
    User.findById(cert.userId).select("name").lean(),
    Course.findById(cert.courseId).select("title difficulty").lean(),
  ]);

  return (
    <PageContainer padding="md" className="flex-1 flex items-center justify-center">
      <Card
        elevation="elevated"
        className="w-full max-w-xl p-8 text-center border-emerald-500/35 space-y-4"
      >
        <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
        <Badge variant="success">Verified Certificate</Badge>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
          {user?.name ?? "Learner"}
        </h1>
        <p className="text-sm text-muted">
          successfully completed{" "}
          <strong className="text-foreground">{course?.title ?? "Course"}</strong>
        </p>
        <p className="text-xs text-muted font-mono pt-2">
          ID: {cert.verifyId} · Issued{" "}
          {new Date(cert.issuedAt).toLocaleDateString()}
        </p>
      </Card>
    </PageContainer>
  );
}
