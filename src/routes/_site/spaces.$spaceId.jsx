import { useCallback, useEffect, useState } from "react";
import AssetDetailsDialog from '@/components/spaces/AssetDetailsDialog';
import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { Boxes, Download, Layers, Ruler, ShieldCheck } from "lucide-react";
import ScenePreview from "@/components/scene/ScenePreview";
import AssetShelf from '@/components/spaces/AssetShelf';
import ReportDialog from "@/components/spaces/ReportDialog";
import { getSpace, getSpaceAccess } from "@/lib/server-fns";
import { categoryAccent, categoryLabel } from "@/lib/categories";
import { assetLabel } from "@/lib/assetCatalog";
import { useAssetCatalog } from "@/hooks/useAssetCatalog";

import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_site/spaces/$spaceId")({
  loader: async ({ params }) => {
    const space = await getSpace({ data: { spaceId: params.spaceId } });
    if (!space) throw notFound();
    return space;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title || "Scene"} — Imaginable Spaces` },
      { name: "description", content: loaderData?.tagline || "An impossible space, previewed in 3D." },
    ],
  }),
  component: SpaceDetail,
});

function SpaceDetail() {
  const catalog = useAssetCatalog();
  const space = Route.useLoaderData();
  const { isAuthenticated } = useAuth();
  const [access, setAccess] = useState({ owned: false, isOwner: false });
  const [selection, setSelection] = useState(null);
  const selectAsset = useCallback((assetId, trigger, container) => {
    setSelection({ assetId, trigger, container, spaceId: space.id });
  }, [space.id]);
  const accent = categoryAccent(space.category);
  const scene = space.scene || {};
  const rooms = scene.rooms || [];
  const placements = scene.placements || [];

  useEffect(() => {
    if (!isAuthenticated) {
      setAccess({ owned: false, isOwner: false });
      return;
    }
    let active = true;
    getSpaceAccess({ data: { spaceId: space.id } })
      .then((result) => {
        if (active) setAccess(result);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated, space.id]);

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        <Link to="/browse" className="hover:text-foreground">
          store
        </Link>
        <span>/</span>
        <span style={{ color: accent }}>{categoryLabel(space.category)}</span>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="panel overflow-hidden [&:has([data-viewer-expanded])]:!backdrop-filter-none">
            <div className="flex items-center justify-between border-b border-border/70 px-4 py-2.5">
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                scene viewer · select a model for details
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
                rev {space.revision || 1}
              </span>
            </div>
            <div className="relative bg-[#07090d]">
              <ScenePreview scene={scene} accent={accent} height={440} fullscreen onSelectAsset={selectAsset} presenceRoom={space.status === 'published' && rooms.length > 0 ? `${space.id}.${space.revision || 1}` : undefined} />
              {selection?.spaceId === space.id && <AssetDetailsDialog space={space} selection={selection} access={access} onClose={() => setSelection(null)} />}
            </div>
            {space.status === 'published' && rooms.length > 0 && <p className="border-t border-border/70 px-4 py-2.5 text-xs text-muted-foreground">Walk mode shares your live position and display name (or a visitor alias) with others in this space.</p>}
          </div>

          <div className="mt-6">
            <h1 className="font-heading text-3xl font-semibold leading-tight sm:text-4xl">{space.title}</h1>
            <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
              {space.tagline || space.description}
            </p>
            {space.description && space.tagline && (
              <p className="mt-4 max-w-2xl whitespace-pre-line text-[13.5px] leading-relaxed text-muted-foreground/90">
                {space.description}
              </p>
            )}
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="panel p-5">
              <p className="mono-label flex items-center gap-2">
                <Layers className="h-3 w-3" /> rooms ({rooms.length})
              </p>
              <ul className="mt-3 space-y-2">
                {rooms.map((room) => (
                  <li key={room.id} className="flex items-baseline justify-between gap-3 text-[12.5px]">
                    <span className="text-foreground/90">{room.label}</span>
                    <span className="font-mono text-[10px] text-muted-foreground/70">
                      {room.w}×{room.d}×{room.h ?? 3} m
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="panel p-5">
              <p className="mono-label flex items-center gap-2">
                <Boxes className="h-3 w-3" /> placements ({placements.length})
              </p>
              <ul className="mt-3 space-y-2">
                {placements.map((p, i) => (
                  <li key={p.id || i} className="flex items-baseline justify-between gap-3 text-[12.5px]">
                    <button type="button" className="text-left text-foreground/90 hover:text-primary hover:underline" aria-haspopup="dialog" onClick={(event) => selectAsset(p.asset, event.currentTarget)}>{assetLabel(catalog, p.asset)}</button>
                    <span className="font-mono text-[10px] text-muted-foreground/70">
                      {p.x}, {p.y} · {p.rotation || 0}°
                    </span>
                  </li>
                ))}
                {placements.length === 0 && (
                  <li className="text-[12px] text-muted-foreground">No placements in this scene.</li>
                )}
              </ul>
            </div>
          </div>

          <div className="panel mt-3 p-5">
            <div className="flex items-center justify-between">
              <p className="mono-label">scene package · json</p>
              <span className="font-mono text-[10px] text-muted-foreground/60">
                rooms[{rooms.length}] placements[{placements.length}]
              </span>
            </div>
            <pre className="mt-3 max-h-56 overflow-auto rounded-lg bg-background/80 p-3 font-mono text-[10.5px] leading-relaxed text-muted-foreground">
{JSON.stringify({ units: scene.units || "m", palette: scene.palette, rooms: rooms.slice(0, 3), placements: placements.slice(0, 4) }, null, 2)}
            </pre>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="panel p-5">
            <AssetShelf space={space} access={access} />

            <div className="mt-5 space-y-3 border-t border-border/70 pt-4">
              <Row icon={Ruler} label="Format" value={`${scene.units || "m"} · ${rooms.length} rooms`} />
              <Row icon={Boxes} label="Assets" value={`${space.asset_count || 0} unique`} />
              <Row icon={Download} label="Downloads" value={space.downloads || 0} />
              <Row icon={ShieldCheck} label="Licence" value={space.licence || "Studio licence"} />
            </div>



            <div className="mt-5 border-t border-border/70 pt-4">
              <p className="mono-label">creator</p>
              <p className="mt-2 font-heading text-[14px] font-semibold">{space.creator_name}</p>
              <p className="font-mono text-[11px] text-muted-foreground">@{space.creator_handle}</p>
            </div>

            <div className="mt-4 border-t border-border/70 pt-3">
              {isAuthenticated ? (
                <ReportDialog space={space} />
              ) : (
                <span className="text-[11px] text-muted-foreground/60">Sign in to report this listing</span>
              )}
            </div>
          </div>

          {(space.revisions || []).length > 1 && (
            <div className="panel mt-3 p-5">
              <p className="mono-label">revision history</p>
              <ul className="mt-3 space-y-2">
                {[...(space.revisions || [])].reverse().slice(0, 6).map((rev) => (
                  <li key={`${rev.revision}-${rev.digest}`} className="flex items-baseline justify-between gap-2 text-[11.5px]">
                    <span className="text-muted-foreground">rev {rev.revision}</span>
                    <span className="font-mono text-[10px] text-muted-foreground/60">{rev.digest}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      <span className="text-[12px] text-foreground/90">{value}</span>
    </div>
  );
}