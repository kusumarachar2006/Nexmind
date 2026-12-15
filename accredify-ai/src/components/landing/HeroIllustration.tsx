import {
  ArrowDown,
  Check,
  Download,
  FileImage,
  FileSpreadsheet,
  FileText,
  ScanText,
} from "lucide-react";

const DOCS = [
  { icon: FileText, name: "Workshop_Report_AI.pdf", tag: "PDF" },
  { icon: FileImage, name: "Attendance_Sheet_scan.jpg", tag: "Scan" },
  { icon: FileSpreadsheet, name: "Accreditation_2026.xlsx", tag: "Sheet" },
];

const CRITERIA = [
  { label: "Curricular Aspects", done: true },
  { label: "Teaching & Learning", done: true },
  { label: "Research & Extension", done: true },
  { label: "Student Support", done: false },
];

/** Documents → AI processing → organized report, drawn with UI primitives. */
export function HeroIllustration() {
  return (
    <div
      className="relative rounded-2xl border border-border bg-card p-4 shadow-panel sm:p-6"
      role="img"
      aria-label="Illustration: uploaded documents are processed by AI and turned into an organized accreditation report"
    >
      <div className="mb-5 flex items-center justify-between">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-accent" />
          <span className="h-2.5 w-2.5 rounded-full bg-accent" />
          <span className="h-2.5 w-2.5 rounded-full bg-accent" />
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">accredify / vvce-workspace</span>
      </div>

      <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
        {/* Inputs */}
        <div>
          <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Uploaded Evidence
          </p>
          <div className="relative space-y-2 overflow-hidden rounded-xl bg-muted p-2">
            {DOCS.map(({ icon: Icon, name, tag }) => (
              <div
                key={name}
                className="flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-2"
              >
                <Icon className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate text-xs font-medium text-foreground">{name}</span>
                <span className="ml-auto rounded bg-secondary px-1.5 py-0.5 font-mono text-[9px] text-accent-foreground">
                  {tag}
                </span>
              </div>
            ))}
            <span className="animate-scan pointer-events-none absolute inset-x-2 h-0.5 rounded-full bg-highlight" />
          </div>
        </div>

        {/* AI processing */}
        <div className="flex flex-col items-center gap-2 py-1 sm:flex-row sm:gap-2">
          <span className="flow-line hidden h-0.5 w-5 sm:block" />
          <ArrowDown className="h-4 w-4 text-highlight sm:hidden" />
          <div className="flex flex-col items-center">
            <span className="animate-soft-pulse grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground">
              <ScanText className="h-7 w-7" />
            </span>
            <span className="mt-2 text-center font-mono text-[10px] leading-tight text-muted-foreground">
              OCR Text
              <br />
              Gemini AI
              <br />
              NAAC / NBA
            </span>
          </div>
          <span className="flow-line hidden h-0.5 w-5 sm:block" />
          <ArrowDown className="h-4 w-4 text-highlight sm:hidden" />
        </div>

        {/* Output report */}
        <div>
          <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Accreditation Report
          </p>
          <div className="rounded-xl border border-border bg-card p-3 shadow-card">
            <p className="text-xs font-bold text-foreground">VVCE Compliance 2026</p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
              <div className="h-full w-[85%] rounded-full bg-highlight" />
            </div>
            <p className="mt-1 font-mono text-[10px] text-muted-foreground">85% criteria verified</p>
            <ul className="mt-3 space-y-1.5">
              {CRITERIA.map((c) => (
                <li key={c.label} className="flex items-center gap-2 text-[11px] text-foreground">
                  <span
                    className={
                      c.done
                        ? "grid h-4 w-4 place-items-center rounded-full bg-primary text-primary-foreground"
                        : "grid h-4 w-4 place-items-center rounded-full border border-warning"
                    }
                  >
                    {c.done && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                  </span>
                  <span className="truncate">{c.label}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-center gap-1.5 rounded-md bg-secondary py-1.5 text-[11px] font-semibold text-primary">
              <Download className="h-3 w-3" /> Official PDF & Excel
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
