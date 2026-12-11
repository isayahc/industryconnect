import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, Search, UserRound, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/browse", label: "Store" },
  { to: "/studio", label: "Workbench" },
  { to: "/library", label: "Library" },
];

export default function SiteHeader() {
  const { isAuthenticated, isLoadingAuth, navigateToLogin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    setOpen(false);
  }, [path]);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-5 sm:gap-6 sm:px-8">
        <Link to="/" className="group flex items-center gap-3">
          <span className="relative grid h-8 w-8 place-items-center rounded-md border border-primary/40 bg-primary/10">
            <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_12px_hsl(var(--primary))]" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-heading text-[13px] font-semibold tracking-[0.16em] text-foreground">
              IMAGINABLE
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.42em] text-muted-foreground">
              spaces
            </span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "rounded-full px-3.5 py-2 text-[13px] text-muted-foreground transition-colors hover:text-foreground",
                path.startsWith(item.to) && "bg-secondary/70 text-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            to="/browse"
            className={cn("hidden h-9 items-center gap-2 rounded-full border border-border px-3.5 text-[12px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground sm:flex", isAuthenticated && "md:max-lg:hidden")}
          >
            <Search className="h-3.5 w-3.5" />
            Search scenes
            <span className="font-mono text-[10px] text-muted-foreground/60">⌘K</span>
          </Link>

          {isLoadingAuth ? (
            <div className="h-9 w-[4.5rem] animate-pulse rounded-full bg-secondary" />
          ) : isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/studio"
                className="hidden h-9 items-center rounded-full bg-primary px-4 text-[12px] font-medium text-primary-foreground transition-opacity hover:opacity-90 sm:flex"
              >
                Publish a space
              </Link>
              <Link to="/account" title="My Account" aria-label="My Account" activeProps={{ className: "border-primary/40 text-foreground" }} className="hidden h-9 items-center gap-2 rounded-full border border-border px-2.5 text-muted-foreground hover:text-foreground md:flex">
                <UserRound className="h-4 w-4" aria-hidden="true" />
                <span className="hidden whitespace-nowrap text-xs xl:inline">My Account</span>
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className="h-9 whitespace-nowrap rounded-full border border-border bg-secondary/60 px-3 text-[12px] font-medium text-foreground transition-colors hover:border-primary/40"
              >
                Log out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigateToLogin()}
              className="h-9 whitespace-nowrap rounded-full bg-primary px-4 text-[12px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Log in
            </button>
          )}

          <button
            onClick={() => setOpen((v) => !v)}
            className="grid h-9 w-9 place-items-center rounded-full border border-border text-muted-foreground md:hidden"
            aria-label="Menu"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border/70 bg-background/95 px-5 py-3 md:hidden">
          {(isAuthenticated ? [...NAV, { to: "/account", label: "My Account" }] : NAV).map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="block rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}