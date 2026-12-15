import { ShieldCheck } from "lucide-react";

export function Logo({ className = "", inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <a href="#top" className={`flex items-center gap-2.5 ${className}`} aria-label="Accredify AI home">
      <span
        className={`grid h-9 w-9 place-items-center rounded-lg ${
          inverted ? "bg-navy-deep-foreground text-navy-deep" : "bg-primary text-primary-foreground"
        }`}
      >
        <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
      </span>
      <span
        className={`font-display text-lg font-extrabold tracking-tight ${
          inverted ? "text-navy-deep-foreground" : "text-foreground"
        }`}
      >
        Accredify<span className="text-highlight"> AI</span>
      </span>
    </a>
  );
}
