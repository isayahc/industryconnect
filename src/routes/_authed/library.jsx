import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, ExternalLink } from "lucide-react";
import SceneWire from "@/components/scene/SceneWire";
import { myLibrary } from "@/lib/server-fns";
import { downloadScenePackage } from "@/lib/downloadPackage";
import { categoryAccent, categoryLabel } from "@/lib/categories";

export const Route = createFileRoute("/_authed/library")({
  loader: () => myLibrary(),
  head: () => ({ meta: [{ title: "Library — Imaginable Spaces" }] }),
  component: Library,
});

function Library() {
  const { items } = Route.useLoaderData();

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <p className="mono-label">library</p>
      <h1 className="mt-2 font-heading text-2xl font-semibold sm:text-3xl">Scenes you own</h1>
      <p className="mt-2 text-[13px] text-muted-foreground">
        Every purchase stays downloadable here, with the licence attached to the package.
      </p>

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border px-6 py-20 text-center">
          <p className="font-heading text-lg">Nothing purchased yet</p>
          <p className="mx-auto mt-2 max-w-sm text-[13px] text-muted-foreground">
            Buy a space from the store and it lands here with its scene package ready to download.
          </p>
          <Link
            to="/browse"
            className="mt-6 inline-flex h-10 items-center rounded-full bg-primary px-5 text-[12.5px] font-semibold text-primary-foreground"
          >
            Browse the store
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ purchase, space }) => (
            <div key={purchase.id} className="panel overflow-hidden">
              <div className="relative aspect-[16/9] bg-[#080a0e]">
                <div className="grid-floor absolute inset-0 opacity-40" />
                <SceneWire scene={space.scene} accent={categoryAccent(space.category)} className="relative h-full w-full" height={200} />
              </div>
              <div className="p-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/60">
                  {categoryLabel(space.category)} · rev {space.revision || 1}
                </p>
                <p className="mt-1.5 font-heading text-[14px] font-semibold">{space.title}</p>
                <p className="font-mono text-[10.5px] text-muted-foreground/70">@{space.creator_handle}</p>
                <div className="mt-4 flex items-center gap-2">
                  <button
                    onClick={() => downloadScenePackage(space, `${space.licence} · licensed to ${purchase.buyer_email}`)}
                    className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 text-[11.5px] font-medium text-primary"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </button>
                  <Link
                    to="/spaces/$spaceId"
                    params={{ spaceId: space.id }}
                    className="grid h-9 w-9 place-items-center rounded-full border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    aria-label="Open scene"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}