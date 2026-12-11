import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import SpaceCard from "@/components/spaces/SpaceCard";
import { SAMPLE_SPACES } from "@/lib/sampleSpaces";

export default function FeaturedSpaces({ spaces = SAMPLE_SPACES.slice(0, 6) }) {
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

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {spaces.map((space) => (
          <SpaceCard key={space.id} space={space} />
        ))}
      </div>
    </section>
  );
}