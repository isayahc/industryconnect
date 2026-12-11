import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Download } from "lucide-react";
import SceneWire from "@/components/scene/SceneWire";
import { Image } from "@/components/ui/image";
import { categoryAccent, categoryLabel } from "@/lib/categories";

const MERIDIAN_COVER = 'https://media.base44.com/images/public/6b1c1cfbe42197a1749bba38/3fe5186c4cb85d02c016eb7f8f902619_generated_image.png';

export default function SpaceCard({ space, compact = false }) {
  const accent = categoryAccent(space.category);
  return (
    <Link
      to="/spaces/$spaceId"
      params={{ spaceId: space.id }}
      className="group panel relative flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-primary/40"
    >
      <div className="relative overflow-hidden bg-[#080a0e]" style={{ aspectRatio: compact ? "16 / 9" : "4 / 3" }}>
        <div className="grid-floor absolute inset-0 opacity-50" />
        <div
          className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: `radial-gradient(120% 90% at 70% 0%, ${accent}1f, transparent 60%)` }}
        />
        {space.scene?.showcase === 'meridian-supply' ? (
          <Image src={MERIDIAN_COVER} alt="Concept art of the Meridian Supply orbital showroom" className="relative h-full w-full object-cover" />
        ) : (
          <SceneWire scene={space.scene} accent={accent} className="relative h-full w-full" height={260} />
        )}
        <span
          className="absolute left-3 top-3 rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] backdrop-blur"
          style={{ borderColor: `${accent}55`, color: accent, background: `${accent}12` }}
        >
          {categoryLabel(space.category)}
        </span>
        <span className="absolute right-3 top-3 rounded-full border border-border/80 bg-background/70 px-2.5 py-1 font-mono text-[10px] text-foreground backdrop-blur">
          Free to explore
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-heading text-[15px] font-semibold leading-tight">{space.title}</h3>
          <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>
        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-muted-foreground">{space.tagline}</p>
        <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground/80">
            @{space.creator}
          </span>
          <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground/70">
            <Download className="h-3 w-3" />
            {space.downloads}
          </span>
        </div>
      </div>
    </Link>
  );
}