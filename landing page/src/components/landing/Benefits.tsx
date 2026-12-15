import { Clock, Eye, Layers, ListChecks } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const BENEFITS = [
  { icon: Clock, title: "Less manual compilation", text: "No more copying data from files into templates." },
  { icon: ListChecks, title: "Gaps found early", text: "See missing evidence long before the deadline." },
  { icon: Eye, title: "Traceable evidence", text: "Every figure in a report links back to its source." },
  { icon: Layers, title: "One shared workspace", text: "Departments contribute to the same structure." },
];

export function Benefits() {
  return (
    <section id="benefits" className="border-y border-border bg-muted py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading eyebrow="Benefits" title="Why institutions use it." />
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
