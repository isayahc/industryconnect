import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Boxes, Factory, Gamepad2, Rocket } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";

const ICONS = { manufacturing: Factory, "game-worlds": Gamepad2, "sci-fi": Rocket, "asset-packs": Boxes };

export default function CategoryRail() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="mono-label">browse by world type</p>
          <h2 className="mt-3 font-heading text-2xl font-semibold sm:text-3xl">Four kinds of impossible</h2>
        </div>
        <Link
          to="/browse"
          className="hidden items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground sm:flex"
        >
          All spaces <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map((cat) => {
          const Icon = ICONS[cat.id];
          return (
            <Link
              key={cat.id}
              to="/browse"
              search={{ category: cat.id }}
              className="group relative overflow-hidden rounded-2xl border border-border/80 bg-card/50 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30"
            >
              <div
                className="absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                style={{ background: cat.accent }}
              />
              <Icon className="relative h-5 w-5" style={{ color: cat.accent }} />
              <p className="relative mt-5 font-heading text-[14px] font-semibold">{cat.label}</p>
              <p className="relative mt-1.5 text-[12px] leading-relaxed text-muted-foreground">{cat.blurb}</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}