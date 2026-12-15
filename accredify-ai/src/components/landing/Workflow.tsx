import { FileBarChart, GitMerge, ScanText, Upload } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const STEPS = [
  { icon: Upload, title: "Upload", text: "PDFs, scans and attendance rosters from any department." },
  { icon: ScanText, title: "AI Processing", text: "OCR extraction, Gemini AI parsing and completeness checks." },
  { icon: GitMerge, title: "Staff Verification", text: "Human-in-the-loop audit, discrepancy fixes, and Admin review." },
  { icon: FileBarChart, title: "Report Generation", text: "One-click NAAC/NBA consolidated PDF and Excel downloads." },
];

export function Workflow() {
  return (
    <section id="workflow" className="bg-secondary py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading eyebrow="How it works" title="Four steps from upload to report." />

        <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
          <span
            aria-hidden
            className="absolute left-[12.5%] right-[12.5%] top-8 hidden h-0.5 bg-highlight-soft md:block"
          />
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="group relative flex flex-col items-center text-center">
              <span className="relative z-10 grid h-16 w-16 place-items-center rounded-2xl border border-highlight-soft bg-card text-primary shadow-card transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-7 w-7" />
              </span>
              <span className="mt-5 font-mono text-xs font-semibold text-highlight">
                STEP {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-1.5 font-display text-lg font-bold text-foreground">{title}</h3>
              <p className="mt-2 max-w-[14rem] text-sm leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
