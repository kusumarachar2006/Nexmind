import { ClipboardCheck, GraduationCap, Network, UserCog } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const ROLES = [
  { icon: UserCog, title: "Institution Admin", text: "Provisions staff accounts, assigns departments, audits submissions, and exports reports." },
  { icon: ClipboardCheck, title: "IQAC Coordinator", text: "Reviews evidence completeness, audits attendance fidelity, and compiles criteria." },
  { icon: Network, title: "Department Head (HOD)", text: "Oversees department-level submissions and tracks compliance metrics." },
  { icon: GraduationCap, title: "Faculty / Staff", text: "Uploads event reports, attendance rosters, and performs human-in-the-loop review." },
];

export function Roles() {
  return (
    <section id="roles" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading eyebrow="User roles" title="The right access for every team member." />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ROLES.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="card-lift group rounded-xl border border-border bg-card p-6 text-center shadow-card"
            >
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-bold text-foreground">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
