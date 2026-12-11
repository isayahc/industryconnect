import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import SpaceCard from "@/components/spaces/SpaceCard";
import SpaceFilters from "@/components/spaces/SpaceFilters";
import { listSpaces } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";
import { CATEGORY_BY_ID } from "@/lib/categories";
import { STORE_SORTS } from "@/lib/storeBrowsing";

const SORT_IDS = STORE_SORTS.map(({ id }) => id);

export const Route = createFileRoute("/_site/browse")({
  validateSearch: (search) => ({
    category: typeof search.category === "string" ? search.category : undefined,
    q: typeof search.q === "string" ? search.q : undefined,
    sort: SORT_IDS.includes(search.sort) ? search.sort : undefined,
  }),
  loaderDeps: ({ search }) => ({ category: search.category, q: search.q, sort: search.sort }),
  loader: ({ deps }) => listSpaces({ data: deps }),
  head: () => ({
    meta: [
      { title: "Store — Imaginable Spaces" },
      { name: "description", content: "Browse impossible spaces: futuristic factories, game worlds, sci-fi environments and asset packs." },
    ],
  }),
  component: Browse,
});

function Browse() {
  const spaces = Route.useLoaderData();
  const { category, q, sort } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { user } = useAuth();
  const preferredCategory = Object.hasOwn(CATEGORY_BY_ID, user?.store_category) ? user.store_category : undefined;
  const preferredSort = user?.store_sort === 'popular' ? 'popular' : undefined;
  const applyDefaults = !category && !q && !sort && Boolean(preferredCategory || preferredSort);

  useEffect(() => {
    if (applyDefaults) navigate({ search: { category: preferredCategory, sort: preferredSort }, replace: true });
  }, [applyDefaults, navigate, preferredCategory, preferredSort]);

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <div className="max-w-2xl">
        <p className="mono-label">the store</p>
        <h1 className="mt-3 font-heading text-3xl font-semibold sm:text-4xl">Every scene, catalogued</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          Step inside a space for free, then shop its 3D assets individually or as a bundle.
        </p>
      </div>

      <div className="mt-10">
        <SpaceFilters count={spaces.length} />
      </div>

      {spaces.length === 0 ? (
        <div className="mt-16 rounded-2xl border border-dashed border-border px-6 py-20 text-center">
          <p className="font-heading text-lg">Nothing here yet</p>
          <p className="mx-auto mt-2 max-w-sm text-[13px] text-muted-foreground">
            No published scenes match this search. Try another category, or be the first to list one.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {spaces.map((space) => (
            <SpaceCard key={space.id} space={space} />
          ))}
        </div>
      )}
    </div>
  );
}