"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { jsPDF } from "jspdf";
import { Award, Download, ExternalLink } from "lucide-react";

interface CertItem {
  id: string;
  verifyId: string;
  courseId: string;
  courseTitle: string;
  issuedAt: string;
}

export default function CertificatesPage() {
  const { data: session } = useSession();
  const [certs, setCerts] = useState<CertItem[]>([]);
  const [courses, setCourses] = useState<{ id: string; title: string }[]>([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/certificates");
    if (res.ok) {
      const data = await res.json();
      setCerts(data.certificates ?? []);
      setCourses(data.courses ?? []);
      if (data.courses?.[0]) setSelectedCourse(data.courses[0].id);
    }
  }

  useEffect(() => {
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
    const res = await fetch("/api/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId: selectedCourse }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setError(data?.error?.message || "Could not issue certificate");
      return;
    }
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
  }

  return (
    <main className="max-w-4xl w-full mx-auto px-6 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white flex items-center gap-2">
          <Award className="h-7 w-7 text-amber-400" />
          Course Certificates
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Claim verifiable PDF certificates upon completing all exercises in a course (Pro / Institution plan).
        </p>
      </div>

      <div className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 space-y-4">
        <h2 className="text-sm font-semibold text-white">Claim a Certificate</h2>
        {error && <p className="text-xs text-rose-400">{error}</p>}
        <div className="flex flex-wrap gap-3">
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleClaim}
            className="px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium cursor-pointer"
          >
            Issue Certificate
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {certs.length === 0 ? (
          <p className="text-sm text-slate-500">No certificates issued yet.</p>
        ) : (
          certs.map((c) => (
            <div
              key={c.id}
              className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-semibold text-white">{c.courseTitle}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Verify ID: <span className="font-mono text-indigo-300">{c.verifyId}</span> · Issued{" "}
                  {new Date(c.issuedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href={`/verify/${c.verifyId}`}
                  className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Verify Page
                </Link>
                <button
                  type="button"
                  onClick={() => downloadPdf(c)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
