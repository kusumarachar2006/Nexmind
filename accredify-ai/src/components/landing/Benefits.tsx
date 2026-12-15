import { Clock, Eye, Layers, ListChecks } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const BENEFITS = [
  { icon: Clock, title: "Less manual compilation", text: "No more copying data from scattered Word files into templates." },
  { icon: ListChecks, title: "Gaps found early", text: "Identify missing signatures, attendance, or photos long before audit day." },
  { icon: Eye, title: "Traceable evidence", text: "Every figure in the consolidated report links back to its verified source file." },
  { icon: Layers, title: "Role-Based workspace", text: "Staff manage their own department records while Admins audit college-wide." },
];

export function Benefits() {
  return (
    <section id="benefits" className="border-y border-border bg-muted py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading eyebrow="Benefits" title="Why institutions use Accredify AI." />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card-lift rounded-xl border border-border bg-card p-6 shadow-card">
              <Icon className="h-6 w-6 text-highlight" />
              <h3 className="mt-4 font-display text-base font-bold text-foreground">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
