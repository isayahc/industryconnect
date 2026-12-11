import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export default function CreatorBand() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-8 sm:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-[#0a0c08] p-8 sm:p-12">
        <div className="grid-floor pointer-events-none absolute inset-0 opacity-30" />
        <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-primary/15 blur-[90px]" />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/2 overflow-hidden">
          <div className="animate-sweep h-px w-full bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
        </div>

        <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="mono-label text-primary/80">for creators</p>
            <h2 className="mt-4 font-heading text-3xl font-semibold leading-tight sm:text-4xl">
              Your scenes are inventory.
            </h2>
            <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">
              Sell a finished world, a room kit, or a single machine set. Listings stay private until
              you publish, and every sale lands in your dashboard with a download count attached.
            </p>
          </div>
          <Link
            to="/studio"
            className="group inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-primary px-6 text-[13px] font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            Open the workbench
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}