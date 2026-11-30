import Link from "next/link";
import { Compass } from "lucide-react";
import { PageContainer } from "@/components/ui/PageContainer";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function NotFound() {
  return (
    <PageContainer padding="md" className="flex-1 flex items-center justify-center">
      <EmptyState
        icon={<Compass className="h-6 w-6" />}
        title="404 — Page Not Found"
        description="The page you're looking for doesn't exist or has been moved. Jump back to the course catalogue or your dashboard."
        action={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/courses">
              <Button variant="primary">Browse Courses</Button>
            </Link>
            <Link href="/">
              <Button variant="secondary">Back Home</Button>
            </Link>
          </div>
        }
        className="w-full max-w-lg"
      />
    </PageContainer>
  );
}
