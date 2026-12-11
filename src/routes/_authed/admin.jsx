import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { ShieldAlert } from "lucide-react";
import { adminReports, resolveReport } from "@/lib/server-fns";
import AssetDraftQueue from "@/components/studio/AssetDraftQueue";

export const Route = createFileRoute("/_authed/admin")({
  loader: ({ context }) => (context.user?.role === "admin" ? adminReports() : []),
  head: () => ({ meta: [{ title: "Moderation — Imaginable Spaces" }] }),
  component: Admin,
});

const REASON_LABELS = {
  "stolen-assets": "Uses assets that aren't theirs",
  "broken-scene": "Scene is broken",
  misleading: "Listing doesn't match the scene",
  other: "Other",
};

function Admin() {
  const reports = Route.useLoaderData();
  const { user } = Route.useRouteContext();
  const router = useRouter();
  const resolve = useServerFn(resolveReport);
  const [busy, setBusy] = useState("");

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <ShieldAlert className="mx-auto h-6 w-6 text-muted-foreground" />
        <p className="mt-4 font-heading text-xl">Admins only</p>
        <p className="mt-2 text-[13px] text-muted-foreground">This page is for marketplace moderators.</p>
      </div>
    );
  }

  async function handle(report, status) {
    setBusy(report.id);
    try {
      await resolve({ data: { reportId: report.id, status } });
      toast.success(status === "resolved" ? "Report resolved." : "Report dismissed.");
      await router.invalidate();
    } catch (error) {
      toast.error(error?.message || "Could not update the report.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
      <p className="mono-label">moderation</p>
      <h1 className="mt-2 font-heading text-2xl font-semibold sm:text-3xl">Open reports</h1>

      {reports.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border px-6 py-16 text-center">
          <p className="text-[13px] text-muted-foreground">No open reports. The store is quiet.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-2">
          {reports.map((report) => (
            <div key={report.id} className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="font-heading text-[13.5px] font-semibold">{report.space_title || report.space_id}</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">{REASON_LABELS[report.reason] || report.reason}</p>
                {report.details && <p className="mt-1 text-[12px] text-muted-foreground/80">{report.details}</p>}
                <p className="mt-1 font-mono text-[10px] text-muted-foreground/60">
                  {report.reporter_email} · {new Date(report.created_date).toLocaleDateString("en-US")}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  onClick={() => handle(report, "resolved")}
                  disabled={busy === report.id}
                  className="h-9 rounded-full bg-primary px-3.5 text-[11.5px] font-semibold text-primary-foreground disabled:opacity-50"
                >
                  Resolve
                </button>
                <button
                  onClick={() => handle(report, "dismissed")}
                  disabled={busy === report.id}
                  className="h-9 rounded-full border border-border px-3.5 text-[11.5px] text-foreground hover:border-primary/40 disabled:opacity-50"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <AssetDraftQueue />
    </div>
  );
}