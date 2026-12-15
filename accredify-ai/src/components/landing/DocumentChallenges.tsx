import {
  CircleAlert,
  CircleCheck,
  CircleX,
  Copy,
  FileQuestion,
  FileWarning,
  Gauge,
  PencilLine,
  Tags,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const CHALLENGES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: FileWarning, title: "Blurry or Unreadable Documents", text: "Poor-quality scans are flagged before extraction." },
  { icon: Copy, title: "Duplicate Uploads", text: "Repeated files are detected so evidence isn't counted twice." },
  { icon: FileQuestion, title: "Missing Information", text: "Empty or incomplete fields are highlighted for follow-up." },
  { icon: Tags, title: "Incorrect Classification", text: "Documents filed under the wrong category raise an alert." },
  { icon: Gauge, title: "Low OCR Confidence", text: "Uncertain text extraction is marked for a second look." },
  { icon: PencilLine, title: "Manual Review and Correction", text: "Users can review and fix extracted data at any step." },
];

const STATUSES = [
  {
    icon: CircleCheck,
    file: "Workshop_Report_AI.pdf",
    label: "Successfully Processed",
    tone: "bg-status-ok-soft text-status-ok",
  },
  {
    icon: CircleAlert,
    file: "Attendance_Sheet_scan.jpg",
    label: "Requires Manual Review",
    tone: "bg-status-review-soft text-status-review",
  },
  {
    icon: CircleX,
    file: "Corrupted_File.pdf",
    label: "Processing Failed",
    tone: "bg-status-failed-soft text-status-failed",
  },
];

export function DocumentChallenges() {
  return (
    <section id="challenges" className="border-t border-border bg-muted py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading
          eyebrow="Edge cases"
          title="Built for Real-World Document Challenges"
          description="Accredify AI intelligently identifies document issues and guides users towards accurate results."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
            {CHALLENGES.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="card-lift flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-card"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold text-foreground">{title}</h3>
                  <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-card">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Processing status — example
            </p>
            <ul className="mt-4 space-y-2.5">
              {STATUSES.map(({ icon: Icon, file, label, tone }) => (
                <li key={file} className="rounded-lg border border-border p-3">
                  <p className="truncate text-xs font-medium text-foreground">{file}</p>
                  <span
                    className={`mt-2 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ${tone}`}
                  >
                    <Icon className="h-3.5 w-3.5" /> {label}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-border pt-4 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-status-ok" /> Green (Verified)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-status-review" /> Yellow (Review)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-status-failed" /> Red (Attention)
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
