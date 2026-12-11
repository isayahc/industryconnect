import { Link } from "@tanstack/react-router";
import { ArrowRight, Boxes } from "lucide-react";
import SceneWire from "@/components/scene/SceneWire";
import { SAMPLE_SPACES } from "@/lib/sampleSpaces";

const FALLBACK = SAMPLE_SPACES[0];

export default function Hero({ space }) {
  const HERO_SCENE = space || FALLBACK;
  return (
    <section className="relative overflow-hidden border-b border-border/70">
      <div className="grid-floor pointer-events-none absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full bg-primary/10 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pt-24">
        <div>
          <p className="mono-label flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            spatial marketplace · scene format astra.scene
          </p>

          <h1 className="mt-6 font-heading text-[44px] font-semibold leading-[0.94] tracking-[-0.03em] sm:text-[62px] lg:text-[72px]">
            Spaces that
            <br />
            <span className="text-gradient">can&apos;t exist.</span>
            <br />
            Built anyway.
          </h1>

          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
            A marketplace for spatial scenes with no real-world equivalent — lights-out foundries,
            orbital depots, playable districts. Author them in the open-industries workbench, preview
            every room in 3D, and sell the assets inside.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              to="/browse"
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-[13px] font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
            >
              Enter the store
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/studio"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-border px-6 text-[13px] font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-secondary/40"
            >
              <Boxes className="h-4 w-4 text-primary" />
              Open the workbench
            </Link>
          </div>

          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-border/70 pt-6">
            {[
              ["Shop", "assets + bundles"],
              ["Preview", "3D, in-browser"],
              ["Licence", "studio-ready"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="mono-label">{k}</dt>
                <dd className="mt-1.5 text-[13px] text-foreground/90">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="panel glow-ring relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
              <span className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.22em] text-primary">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                live preview
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground/70">
                foundry-nine.astra
              </span>
            </div>

            <div className="relative bg-[#07090d]">
              <div className="grid-floor absolute inset-0 opacity-60" />
              <div className="animate-drift">
                <SceneWire scene={HERO_SCENE.scene} className="relative h-[260px] w-full sm:h-[320px]" height={320} labels />
              </div>
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 border-t border-border/60 bg-background/70 px-4 py-2.5 backdrop-blur">
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                  assembly hall · 16 × 12 m
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
                  5 placements
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="font-heading text-[13px] font-semibold">{HERO_SCENE.title}</p>
                <p className="font-mono text-[10px] text-muted-foreground/70">@{HERO_SCENE.creator}</p>
              </div>
              <span className="rounded-full bg-primary px-3 py-1.5 font-mono text-[11px] font-medium text-primary-foreground">
                Free to explore
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-border/70 bg-card/60 px-3.5 py-2.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground/70">
              json
            </span>
            <span className="truncate font-mono text-[11px] text-muted-foreground">
              rooms[3] · placements[5] · units &quot;m&quot;
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}