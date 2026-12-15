import type { ReactNode } from "react";
import {
  AlertCircle,
  Check,
  Download,
  FileBarChart,
  FileText,
  FolderCheck,
  ScanText,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "./SectionHeading";

type Module = {
  id: string;
  number: string;
  icon: LucideIcon;
  title: string;
  description: string;
  points: string[];
  preview: ReactNode;
};

function DocumentPreview() {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
        <FileText className="h-4 w-4 text-primary" />
        <span className="text-xs font-medium text-foreground">Workshop_Report.pdf</span>
        <span className="ml-auto font-mono text-[10px] text-status-ok font-semibold">OCR 98%</span>
      </div>
      <div className="rounded-lg border border-border bg-card px-3 py-2">
        <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          Classified as
        </p>
        <p className="mt-0.5 text-xs font-semibold text-foreground">Workshop Compliance Report</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {["Title", "Date", "Resource Person", "Attendance"].map((f) => (
            <span
              key={f}
              className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-accent-foreground"
            >
              {f} ✓
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function AccreditationPreview() {
  const rows = [
    { c: "C1", label: "Curricular Aspects", have: 12, total: 12 },
    { c: "C2", label: "Teaching & Learning", have: 18, total: 20 },
    { c: "C3", label: "Research & Extension", have: 14, total: 14 },
  ];
  return (
    <ul className="space-y-2">
      {rows.map((r) => {
        const complete = r.have === r.total;
        return (
          <li
            key={r.c}
            className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2"
          >
            <span className="font-mono text-[10px] font-semibold text-highlight">{r.c}</span>
            <span className="truncate text-xs font-medium text-foreground">{r.label}</span>
            {complete ? (
              <span className="ml-auto flex items-center gap-1 font-mono text-[10px] text-status-ok font-semibold">
                <Check className="h-3 w-3" strokeWidth={3} /> {r.have}/{r.total}
              </span>
            ) : (
              <span className="ml-auto flex items-center gap-1 rounded bg-status-review-soft px-1.5 py-0.5 font-mono text-[10px] text-status-review font-semibold">
                <AlertCircle className="h-3 w-3" /> {r.total - r.have} missing
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function ReportPreview() {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-foreground">VVCE_Accreditation_Report</p>
        <span className="grid h-6 w-6 place-items-center rounded-md bg-primary text-primary-foreground">
          <Download className="h-3.5 w-3.5" />
        </span>
      </div>
      <div className="mt-3 space-y-1.5">
        <div className="h-1.5 w-full rounded-full bg-secondary" />
        <div className="h-1.5 w-5/6 rounded-full bg-secondary" />
        <div className="h-1.5 w-2/3 rounded-full bg-secondary" />
      </div>
      <div className="mt-3 flex gap-1.5">
        {["PDF", "XLSX", "NAAC", "NBA"].map((f) => (
          <span
            key={f}
            className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
          >
            {f}
          </span>
        ))}
      </div>
    </div>
  );
}

const MODULES: Module[] = [
  {
    id: "document-automation",
    number: "01",
    icon: ScanText,
    title: "Document Automation",
    description:
      "Upload PDFs, scanned documents, and images. Extract text via OCR, detect embedded photographs, and classify institutional records automatically.",
    points: [
      "Blurry Document & Low Confidence Detection",
      "Multi-format Support (PDF, DOCX, JPG, PNG)",
      "Automated Text & Metadata Extraction",
      "Attendance Sheet Roster OCR",
      "Manual Review and Staff Correction",
    ],
    preview: <DocumentPreview />,
  },
  {
    id: "accreditation-management",
    number: "02",
    icon: FolderCheck,
    title: "Accreditation Management",
    description:
      "Organize institutional evidence under NAAC & NBA criteria. Audit completeness, detect missing signatures, and validate attendee counts.",
    points: [
      "8-Point AI Completeness Checklist",
      "Missing Signature & Photo Flagging",
      "Attendance Count Discrepancy Checks",
      "Multi-Department RBAC & Isolation",
      "Admin Approval & Closed-Loop Returns",
    ],
    preview: <AccreditationPreview />,
  },
  {
    id: "report-generation",
    number: "03",
    icon: FileBarChart,
    title: "Report Generation",
    description:
      "Generate audit-ready consolidated reports in vector PDF and multi-sheet Excel formats, containing only verified submissions.",
    points: [
      "Verified-Only Inclusion Gate",
      "Automated Duplicate Deduplication",
      "Department & Category-wise Filtering",
      "Official Vector PDF Report Export",
      "Multi-Tab Excel (.xlsx) Export",
    ],
    preview: <ReportPreview />,
  },
];

export function CoreModules() {
  return (
    <section id="modules" className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading
          eyebrow="Core modules"
          title="Three modules. One path to accreditation."
          description="Each module handles one stage of the accreditation workflow — from raw departmental evidence to finished audit reports."
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {MODULES.map(({ id, number, icon: Icon, title, description, points, preview }) => (
            <article
              key={id}
              id={id}
              className="card-lift group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-7 shadow-card"
            >
              <span className="absolute inset-x-0 top-0 h-1 bg-primary transition-colors group-hover:bg-highlight" />
              <div className="flex items-start justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="font-mono text-sm font-semibold text-muted-foreground">{number}</span>
              </div>
              <h3 className="mt-6 font-display text-2xl font-extrabold tracking-tight text-foreground">
                {title}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{description}</p>
              <p className="mt-6 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Capabilities
              </p>
              <ul className="mt-3 space-y-2">
                {points.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-sm font-medium text-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-highlight" strokeWidth={2.5} />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-7">
                <div className="rounded-xl bg-muted p-3">{preview}</div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
