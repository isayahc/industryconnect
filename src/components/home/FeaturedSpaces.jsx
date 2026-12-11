import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import SpaceCard from "@/components/spaces/SpaceCard";

export default function FeaturedSpaces({ spaces = [] }) {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
      <div className="flex items-end justify-between gap-6 border-t border-border/70 pt-12">
        <div>
          <p className="mono-label">new in the store</p>
          <h2 className="mt-3 font-heading text-2xl font-semibold sm:text-3xl">This month&apos;s scenes</h2>
        </div>
        <Link
          to="/browse"
          className="group inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-[12px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {spaces.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border px-6 py-16 text-center">
          <p className="font-heading text-lg">The store is opening</p>
          <p className="mx-auto mt-2 max-w-sm text-[13px] text-muted-foreground">
            No scenes are published yet. Creators can list the first one from the workbench.
          </p>
          <Link
            to="/studio"
            className="mt-5 inline-flex h-10 items-center rounded-full bg-primary px-5 text-[12.5px] font-semibold text-primary-foreground"
          >
            Open the workbench
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {spaces.map((space) => (
            <SpaceCard key={space.id} space={space} />
          ))}
        </div>
      )}
    </section>
  );
}