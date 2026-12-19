"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { jsPDF } from "jspdf";
import { Award, Download, ExternalLink, Share2 } from "lucide-react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  MotionPage,
  PageContainer,
  SectionHeader,
  Select,
} from "@/components/ui";

interface CertItem {
  id: string;
  verifyId: string;
  courseId: string;
  courseTitle: string;
  issuedAt: string;
}

export default function CertificatesPage() {
  const { data: session } = useSession();
  const [certs, setCerts] = React.useState<CertItem[]>([]);
  const [courses, setCourses] = React.useState<{ id: string; title: string }[]>([]);
  const [selectedCourse, setSelectedCourse] = React.useState("");
  const [error, setError] = React.useState("");
  const [claiming, setClaiming] = React.useState(false);

  async function load() {
    const res = await fetch("/api/certificates");
    if (res.ok) {
      const data = await res.json();
      setCerts(data.certificates ?? []);
      setCourses(data.courses ?? []);
      if (data.courses?.[0]) setSelectedCourse(data.courses[0].id);
    }
  }

  React.useEffect(() => {
    fetch("/api/certificates")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setCerts(data.certificates ?? []);
        setCourses(data.courses ?? []);
        if (data.courses?.[0]) setSelectedCourse(data.courses[0].id);
      });
  }, []);

  async function handleClaim() {
    setError("");
    setClaiming(true);
    const res = await fetch("/api/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId: selectedCourse }),
    });
    const data = await res.json().catch(() => null);
    setClaiming(false);
    if (!res.ok) {
      setError(data?.error?.message || "Could not issue certificate");
      return;
    }
    toast.success("Certificate issued!");
    load();
  }

  function downloadPdf(cert: CertItem) {
    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 842, 595, "F");
    doc.setDrawColor(99, 102, 241);
    doc.setLineWidth(4);
    doc.rect(24, 24, 794, 547);

    doc.setTextColor(129, 140, 248);
    doc.setFontSize(16);
    doc.text("CODEMENTOR AI — CERTIFICATE OF COMPLETION", 421, 130, {
      align: "center",
    });

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(34);
    doc.text(session?.user?.name || "Learner", 421, 230, { align: "center" });

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(15);
    doc.text("has successfully completed the course", 421, 280, {
      align: "center",
    });

    doc.setTextColor(52, 211, 153);
    doc.setFontSize(24);
    doc.text(cert.courseTitle, 421, 330, { align: "center" });

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(11);
    doc.text(
      `Issued: ${new Date(cert.issuedAt).toLocaleDateString()}   |   Verify ID: ${cert.verifyId}`,
      421,
      460,
      { align: "center" }
    );
    doc.save(`certificate-${cert.verifyId}.pdf`);
    toast.success("Downloaded certificate PDF");
  }

  function shareLinkedIn(cert: CertItem) {
    const verifyUrl = `${window.location.origin}/verify/${cert.verifyId}`;
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(verifyUrl)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <MotionPage>
      <PageContainer padding="md" className="space-y-8">
        <SectionHeader
          title="Course Certificates"
          subtitle="Claim verifiable PDF certificates upon completing all exercises in a course (Pro / Institution plan)."
          badge={
            <Badge variant="warning">
              <Award className="h-3.5 w-3.5" />
              Verified Credentials
            </Badge>
          }
        />

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Claim a Certificate</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {error && <p className="text-xs text-rose-500">{error}</p>}
            <div className="flex flex-wrap items-center gap-3">
              <Select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                aria-label="Select completed course"
                className="min-w-[240px]"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
              <Button
                variant="primary"
                loading={claiming}
                disabled={!selectedCourse}
                onClick={handleClaim}
              >
                Issue Certificate
              </Button>
            </div>
          </CardContent>
        </Card>

        {certs.length === 0 ? (
          <EmptyState
            icon={<Award className="h-6 w-6" />}
            title="No certificates claimed yet"
            description="Complete all exercises in any course and click Issue Certificate above to generate your verifiable PDF credential."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 auto-rows-fr">
            {certs.map((cert) => (
              <Card key={cert.id} interactive className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="success">Verified</Badge>
                    <span className="text-xs font-mono text-muted">
                      {cert.verifyId}
                    </span>
                  </div>
                  <CardTitle className="pt-1">{cert.courseTitle}</CardTitle>
                  <p className="text-xs text-muted">
                    Issued {new Date(cert.issuedAt).toLocaleDateString()}
                  </p>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center gap-2 pt-0">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => downloadPdf(cert)}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download PDF
                  </Button>
                  <Link href={`/verify/${cert.verifyId}`}>
                    <Button variant="secondary" size="sm">
                      <ExternalLink className="h-3.5 w-3.5" />
                      Verify Link
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => shareLinkedIn(cert)}
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    Share
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </PageContainer>
    </MotionPage>
  );
}
