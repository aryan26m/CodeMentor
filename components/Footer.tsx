"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PageContainer } from "@/components/ui/PageContainer";
import { Badge } from "@/components/ui/Badge";

const FOOTER_COLUMNS = [
  {
    title: "Platform",
    links: [
      { label: "Course Catalogue", href: "/courses" },
      { label: "Study Hub", href: "/study" },
      { label: "AI Tutor", href: "/tutor" },
      { label: "Dashboard", href: "/dashboard" },
    ],
  },
  {
    title: "Features",
    links: [
      { label: "Classrooms", href: "/classrooms" },
      { label: "Certificates", href: "/certificates" },
      { label: "Recommendations", href: "/recommendations" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Profile & Settings", href: "/profile" },
      { label: "Design System", href: "/design-system" },
      { label: "Sign In", href: "/login" },
      { label: "Create Account", href: "/register" },
    ],
  },
];

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/dsa-practice")) {
    return null;
  }
  return (
    <footer className="mt-auto border-t border-border-subtle bg-surface/60 pb-20 md:pb-0">
      <PageContainer className="py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient font-mono text-sm font-bold text-white shadow-sm">
                {"</>"}
              </span>
              <span className="text-base font-semibold tracking-tight text-foreground">
                CodeMentor AI
              </span>
            </Link>
            <p className="max-w-sm text-sm text-muted leading-relaxed">
              Structured programming paths with deterministic Docker code
              execution and a Socratic AI Tutor that helps you think—never
              spoils the solution.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <Badge variant="primary">v2.0</Badge>
              <Badge variant="outline">Docker Sandbox</Badge>
            </div>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title} className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                {col.title}
              </h3>
              <ul className="space-y-2 text-sm text-muted">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border-subtle pt-6 text-xs text-muted">
          <p>© {new Date().getFullYear()} CodeMentor AI. Built for interactive mastery.</p>
          <p className="font-mono">Press ⌘K / Ctrl+K for Command Palette · ? for Shortcuts</p>
        </div>
      </PageContainer>
    </footer>
  );
}
