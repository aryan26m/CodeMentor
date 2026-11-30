"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { PageContainer } from "@/components/ui/PageContainer";

const LABELS: Record<string, string> = {
  courses: "Courses",
  study: "Study Hub",
  tutor: "AI Tutor",
  dashboard: "Dashboard",
  classrooms: "Classrooms",
  certificates: "Certificates",
  pricing: "Pricing",
  profile: "Profile",
  recommendations: "Recommendations",
  learn: "Lesson",
  practice: "Workspace",
  admin: "Admin",
  analytics: "Analytics",
  users: "Users",
  "design-system": "Design System",
};

/**
 * Displays a clean breadcrumb row on nested/deep pages (2+ path segments).
 */
export function BreadcrumbBar() {
  const pathname = usePathname();
  if (!pathname || pathname === "/") return null;

  const segments = pathname.split("/").filter(Boolean);
  if (segments.length < 2) return null;

  return (
    <div className="border-b border-border-subtle bg-surface/50">
      <PageContainer className="py-2.5">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted overflow-x-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-foreground transition-colors shrink-0"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="sr-only">Home</span>
          </Link>
          {segments.map((seg, idx) => {
            const href = "/" + segments.slice(0, idx + 1).join("/");
            const isLast = idx === segments.length - 1;
            const label =
              LABELS[seg] ??
              decodeURIComponent(seg)
                .replace(/-/g, " ")
                .replace(/\b\w/g, (c) => c.toUpperCase());

            return (
              <span key={href} className="inline-flex items-center gap-1.5 shrink-0">
                <ChevronRight className="h-3.5 w-3.5 text-muted/60" />
                {isLast ? (
                  <span className="font-medium text-foreground truncate max-w-[200px]">
                    {label}
                  </span>
                ) : (
                  <Link
                    href={href}
                    className="hover:text-foreground transition-colors truncate max-w-[160px]"
                  >
                    {label}
                  </Link>
                )}
              </span>
            );
          })}
        </nav>
      </PageContainer>
    </div>
  );
}
