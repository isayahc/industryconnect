import { useEffect, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Search, SlidersHorizontal } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { cn } from "@/lib/utils";

const SORTS = [
  { id: "new", label: "Newest" },
  { id: "popular", label: "Most downloaded" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
];

export default function SpaceFilters({ count }) {
  const search = useSearch({ from: "/_site/browse" });
  const navigate = useNavigate({ from: "/_site/browse" });
  const [term, setTerm] = useState(search.q || "");

  useEffect(() => {
    setTerm(search.q || "");
  }, [search.q]);

  function apply(next) {
    navigate({ search: { ...search, ...next }, replace: true });
  }

  return (
    <div className="flex flex-col gap-4 border-b border-border/70 pb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            apply({ q: term.trim() || undefined });
          }}
          className="flex h-11 flex-1 items-center gap-2 rounded-full border border-border bg-card/60 px-4 focus-within:border-primary/40"
        >
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search scenes, creators, rooms…"
            className="h-full flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground/60"
          />
          {term && (
            <button
              type="button"
              onClick={() => {
                setTerm("");
                apply({ q: undefined });
              }}
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
            >
              clear
            </button>
          )}
        </form>

        <div className="flex h-11 items-center gap-2 rounded-full border border-border bg-card/60 px-4">
          <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
          <select
            value={search.sort || "new"}
            onChange={(e) => apply({ sort: e.target.value })}
            className="bg-transparent text-[12px] text-foreground outline-none"
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id} className="bg-card">
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => apply({ category: undefined })}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-[11.5px] transition-colors",
            !search.category
              ? "border-primary/50 bg-primary/10 text-primary"
              : "border-border text-muted-foreground hover:text-foreground"
          )}
        >
          All spaces
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => apply({ category: cat.id })}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-[11.5px] transition-colors",
              search.category === cat.id
                ? "border-primary/50 bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:text-foreground"
            )}
          >
            {cat.short}
          </button>
        ))}
        <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground/60">
          {count} {count === 1 ? "scene" : "scenes"}
        </span>
      </div>
    </div>
  );
}