import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Boxes, Download, Eye, Pencil, Plus, Rocket, Wallet } from "lucide-react";
import SceneWire from "@/components/scene/SceneWire";
import FormaRustStorefront from "@/components/studio/FormaRustStorefront";
import { myStudio, setSpaceStatus } from "@/lib/server-fns";
import { categoryAccent, categoryLabel } from "@/lib/categories";

export const Route = createFileRoute("/_authed/studio/")({
  loader: () => myStudio(),
  head: () => ({ meta: [{ title: "Workbench — Imaginable Spaces" }] }),
  component: StudioHome,
});

function StudioHome() {
  const data = Route.useLoaderData();
  const router = useRouter();
  const setStatus = useServerFn(setSpaceStatus);
  const [busy, setBusy] = useState("");

  async function toggle(space) {
    setBusy(space.id);
    try {
      await setStatus({ data: { spaceId: space.id, status: space.status === "published" ? "unlisted" : "published" } });
      toast.success(space.status === "published" ? "Listing unlisted." : "Listing published.");
      await router.invalidate();
    } catch (error) {
      toast.error(error?.message || "Could not change the listing.");
    } finally {
      setBusy("");
    }
  }

  const stats = [
    { label: "Published", value: data.published, icon: Rocket },
    { label: "Sales", value: data.soldCount, icon: Download },
    { label: "Revenue", value: `$${data.revenue.toFixed(2)}`, icon: Wallet },
    { label: "Listings", value: data.listingCount, icon: Boxes },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono-label">workbench</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold sm:text-3xl">Your scenes</h1>
        </div>
        <Link
          to="/studio/new"
          className="flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-[12.5px] font-semibold text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> New space
        </Link>
      </div>

      <FormaRustStorefront />

      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="panel p-4">
            <div className="flex items-center justify-between">
              <p className="mono-label">{stat.label}</p>
              <stat.icon className="h-3.5 w-3.5 text-muted-foreground/60" />
            </div>
            <p className="mt-2 font-heading text-2xl font-semibold">{stat.value}</p>
          </div>
        ))}
      </div>

      {data.spaces.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border px-6 py-20 text-center">
          <p className="font-heading text-lg">No scenes yet</p>
          <p className="mx-auto mt-2 max-w-sm text-[13px] text-muted-foreground">
            Author your first space in the workbench — rooms, placements, and asset prices — and publish it to the store.
          </p>
          <Link
            to="/studio/new"
            className="mt-6 inline-flex h-10 items-center rounded-full bg-primary px-5 text-[12.5px] font-semibold text-primary-foreground"
          >
            Open the workbench
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-2">
          {data.spaces.map((space) => (
            <div key={space.id} className="panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-lg bg-[#080a0e] sm:w-32">
                <SceneWire scene={space.scene} accent={categoryAccent(space.category)} className="h-full w-full" height={80} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-heading text-[14px] font-semibold">{space.title}</p>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] ${
                      space.status === "published"
                        ? "border-primary/40 text-primary"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    {space.status}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/60">
                    {categoryLabel(space.category)}
                  </span>
                </div>
                <p className="mt-1 truncate text-[12px] text-muted-foreground">{space.tagline || "No tagline yet"}</p>
                <p className="mt-1.5 font-mono text-[10px] text-muted-foreground/60">
                  {space.asset_count || 0} assets · rev {space.revision || 1}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {space.scene?.showcase === 'meridian-supply' && (
                  <Link to="/studio/$spaceId/layout" params={{ spaceId: space.id }} className="inline-flex h-9 items-center rounded-full border border-border px-3.5 text-[11.5px] hover:border-primary/40">Try layout</Link>
                )}
                <button
                  onClick={() => toggle(space)}
                  disabled={busy === space.id}
                  className="h-9 rounded-full border border-border px-3.5 text-[11.5px] text-foreground hover:border-primary/40 disabled:opacity-50"
                >
                  {space.status === "published" ? "Unlist" : "Publish"}
                </button>
                <Link
                  to="/studio/$spaceId/edit"
                  params={{ spaceId: space.id }}
                  className="grid h-9 w-9 place-items-center rounded-full border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  aria-label="Edit"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Link>
                {space.status === "published" && (
                  <Link
                    to="/spaces/$spaceId"
                    params={{ spaceId: space.id }}
                    className="grid h-9 w-9 place-items-center rounded-full border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    aria-label="View"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {data.sales.length > 0 && (
        <div className="mt-10">
          <p className="mono-label">recent sales</p>
          <div className="mt-3 divide-y divide-border/70 rounded-2xl border border-border/80">
            {data.sales.slice(0, 8).map((sale) => (
              <div key={sale.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[12.5px]">{sale.product_title || 'Past sale'} · {sale.space_title}</p>
                  <p className="font-mono text-[10px] text-muted-foreground/60">
                    {sale.buyer_email || "guest buyer"} · {new Date(sale.created_date).toLocaleDateString("en-US")}
                  </p>
                </div>
                <span className="font-mono text-[12px] text-primary">${(sale.amount / 100).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}