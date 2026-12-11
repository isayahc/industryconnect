import { useState } from "react";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CheckCircle2, Copy, Loader2, Rocket, Save } from "lucide-react";
import SpaceMetaForm from "@/components/studio/SpaceMetaForm";
import AssetPricing from '@/components/studio/AssetPricing';
import SceneEditor from "@/components/studio/SceneEditor";
import ScenePreview from "@/components/scene/ScenePreview";
import { checkScene, saveSpace } from "@/lib/server-fns";
import { cloneScene } from "@/lib/sceneDefaults";

export default function SpaceEditor({ space }) {
  const router = useRouter();
  const navigate = useNavigate();
  const save = useServerFn(saveSpace);
  const check = useServerFn(checkScene);

  const [meta, setMeta] = useState({
    title: space?.title || "",
    tagline: space?.tagline || "",
    description: space?.description || "",
    category: space?.category || "manufacturing",

    licence: space?.licence || "Studio licence",
  });
  const [scene, setScene] = useState(() => cloneScene(space?.scene));
  const [errors, setErrors] = useState([]);
  const [digest, setDigest] = useState(null);
  const [busy, setBusy] = useState("");

  const accent = scene.palette?.accent || "#d4ff3f";

  async function persist(publish) {
    setBusy(publish ? "publish" : "save");
    setErrors([]);
    try {
      const result = await save({
        data: {
          spaceId: space?.id,
          title: meta.title,
          tagline: meta.tagline,
          description: meta.description,
          category: meta.category,

          licence: meta.licence,
          scene,
          publish,
        },
      });
      if (!result.ok) {
        setErrors(result.errors);
        toast.error("The scene needs a fix before it can save.");
        return;
      }
      setDigest(result.digest);
      toast.success(publish ? "Published to the store." : "Draft saved.");
      await router.invalidate();
      navigate({ to: "/studio" });
    } catch (error) {
      toast.error(error?.message || "Could not save this space.");
    } finally {
      setBusy("");
    }
  }

  async function validate() {
    setBusy("validate");
    try {
      const result = await check({ data: { scene } });
      setErrors(result.errors);
      setDigest(result.digest);
      if (result.ok) toast.success(`Scene valid · revision digest ${result.digest}`);
      else toast.error(`${result.errors.length} problem(s) found.`);
    } catch (error) {
      toast.error(error?.message || "Could not validate the scene.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono-label">workbench</p>
          <h1 className="mt-2 font-heading text-2xl font-semibold sm:text-3xl">
            {space ? `Edit “${space.title}”` : "Author a new space"}
          </h1>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Rooms and placements are declarative JSON — the viewer renders exactly what the data says.
          </p>
        </div>
        {space && (
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground/70">
            revision {space.revision || 1} · {space.status}
          </span>
        )}
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_400px]">
        <div className="space-y-5">
          <SpaceMetaForm meta={meta} onChange={setMeta} />
          <SceneEditor scene={scene} onChange={setScene} />
          <AssetPricing scene={scene} onChange={setScene} />
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/70 px-4 py-2.5">
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">live preview</span>
              <span className="font-mono text-[9px] uppercase tracking-[0.16em]" style={{ color: accent }}>
                {scene.rooms?.length || 0} rooms
              </span>
            </div>
            <div className="relative bg-[#07090d]">
              <ScenePreview scene={scene} accent={accent} height={300} />
            </div>
          </div>

          {errors.length > 0 && (
            <div className="mt-4 rounded-xl border border-destructive/40 bg-destructive/10 p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-destructive">fix these</p>
              <ul className="mt-2 space-y-1">
                {errors.map((error) => (
                  <li key={error} className="text-[11.5px] leading-relaxed text-destructive/90">
                    · {error}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {digest && errors.length === 0 && (
            <p className="mt-3 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-primary/80">
              <CheckCircle2 className="h-3 w-3" /> valid · digest {digest}
            </p>
          )}

          <div className="panel mt-4 p-4">
            <div className="flex items-center justify-between">
              <p className="mono-label">scene json</p>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(JSON.stringify(scene, null, 2));
                  toast.success("Scene JSON copied.");
                }}
                className="flex items-center gap-1 text-[10.5px] text-muted-foreground hover:text-foreground"
              >
                <Copy className="h-3 w-3" /> copy
              </button>
            </div>
            <pre className="mt-2 max-h-48 overflow-auto rounded-lg bg-background/80 p-3 font-mono text-[10px] leading-relaxed text-muted-foreground">
{JSON.stringify(scene, null, 2)}
            </pre>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <button
              onClick={() => persist(true)}
              disabled={Boolean(busy)}
              className="flex h-11 items-center justify-center gap-2 rounded-full bg-primary text-[12.5px] font-semibold text-primary-foreground disabled:opacity-60"
            >
              {busy === "publish" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
              {space?.status === "published" ? "Save and keep published" : "Publish to the store"}
            </button>
            <div className="flex gap-2">
              <button
                onClick={() => persist(false)}
                disabled={Boolean(busy)}
                className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full border border-border text-[12px] text-foreground hover:border-primary/40 disabled:opacity-60"
              >
                {busy === "save" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                Save draft
              </button>
              <button
                onClick={validate}
                disabled={Boolean(busy)}
                className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full border border-border text-[12px] text-foreground hover:border-primary/40 disabled:opacity-60"
              >
                {busy === "validate" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                Validate
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}