"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { PageContainer } from "@/components/ui/PageContainer";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <PageContainer padding="md" className="flex-1 flex items-center justify-center">
      <EmptyState
        icon={<AlertTriangle className="h-6 w-6 text-rose-500" />}
        title="Something went wrong"
        description={
          error.message ||
          "An unexpected error occurred while rendering this page."
        }
        action={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" onClick={() => reset()}>
              Try Again
            </Button>
            <Link href="/">
              <Button variant="secondary">Go Home</Button>
            </Link>
          </div>
        }
        className="w-full max-w-lg"
      />
    </PageContainer>
  );
}
