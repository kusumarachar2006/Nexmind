import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, ArrowRight, UserCircle } from "lucide-react";
import { Button } from "./Button";
import { Logo } from "./Logo";
import { useAuth } from "../../context/auth";

const NAV = [
  { href: "#modules", label: "Modules" },
  { href: "#challenges", label: "Audit Intelligence" },
  { href: "#workflow", label: "Workflow" },
  { href: "#about", label: "About" },
  { href: "#roles", label: "User Roles" },
  { href: "#contact", label: "Contact" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  const dashboardPath = user?.role === "ADMIN" ? "/admin" : "/staff";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <Button asChild variant="hero" size="sm" className="hidden h-9 px-4 sm:inline-flex">
              <Link to={dashboardPath}>
                <UserCircle className="h-4 w-4" /> Go to Dashboard
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="outline" size="sm" className="hidden h-9 px-4 sm:inline-flex">
                <Link to="/login">Sign In</Link>
              </Button>
              <Button asChild variant="hero" size="sm" className="hidden h-9 px-4 sm:inline-flex">
                <Link to="/login">
                  Get Started <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </>
          )}
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-md text-foreground hover:bg-secondary md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-border bg-white px-5 py-3 md:hidden shadow-lg" aria-label="Mobile">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-md px-2 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
            >
              {item.label}
            </a>
          ))}
          <div className="mt-3 flex flex-col gap-2">
            {user ? (
              <Button asChild variant="hero" className="w-full">
                <Link to={dashboardPath} onClick={() => setOpen(false)}>
                  Go to Dashboard
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="outline" className="w-full">
                  <Link to="/login" onClick={() => setOpen(false)}>
                    Sign In
                  </Link>
                </Button>
                <Button asChild variant="hero" className="w-full">
                  <Link to="/login" onClick={() => setOpen(false)}>
                    Get Started
                  </Link>
                </Button>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
