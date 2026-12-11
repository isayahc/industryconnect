import { Link } from "@tanstack/react-router";

const COLUMNS = [
  {
    title: "Store",
    links: [
      { label: "All spaces", to: "/browse" },
      { label: "Manufacturing", to: "/browse" },
      { label: "Game worlds", to: "/browse" },
      { label: "Sci-fi", to: "/browse" },
    ],
  },
  {
    title: "Creators",
    links: [
      { label: "Workbench", to: "/studio" },
      { label: "Publish a space", to: "/studio" },
      { label: "My library", to: "/library" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/70">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="font-heading text-sm font-semibold tracking-[0.16em]">IMAGINABLE SPACES</p>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-muted-foreground">
            A marketplace for spatial scenes that could never exist in the real world. Authored in
            the open-industries workbench, with individual models and bundles to collect.
          </p>
          <p className="mono-label mt-6">scene format · astra.scene v1</p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <p className="mono-label">{col.title}</p>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <p className="mono-label">Signal</p>
          <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
            New drops, monthly. No noise.
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-full border border-border px-3 py-2">
            <span className="font-mono text-[11px] text-muted-foreground/70">you@studio.io</span>
            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
          </div>
        </div>
      </div>
      <div className="border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-[11px] text-muted-foreground/70 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© {new Date().getFullYear()} Imaginable Spaces</span>
          <span className="font-mono uppercase tracking-[0.2em]">
            every room is a data structure
          </span>
        </div>
      </div>
    </footer>
  );
}