import { useState } from "react";
import { useServerFn } from "@tanstack/react-router";
import { toast } from "sonner";
import { Flag, Loader2 } from "lucide-react";
import { reportSpace } from "@/lib/server-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const REASONS = [
  { id: "stolen-assets", label: "Uses assets that aren't theirs" },
  { id: "broken-scene", label: "Scene is broken or won't load" },
  { id: "misleading", label: "Listing doesn't match the scene" },
  { id: "other", label: "Something else" },
];

export default function ReportDialog({ space }) {
  const report = useServerFn(reportSpace);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("stolen-assets");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      await report({ data: { spaceId: space.id, spaceTitle: space.title, reason, details } });
      toast.success("Report sent to moderation.");
      setOpen(false);
      setDetails("");
    } catch (error) {
      toast.error(error?.message || "Could not send the report.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-1.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground">
          <Flag className="h-3 w-3" />
          Report this listing
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Report “{space.title}”</DialogTitle>
          <DialogDescription>Moderators review every report.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            {REASONS.map((r) => (
              <label
                key={r.id}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border px-3 py-2.5 text-[12.5px] hover:border-primary/30"
              >
                <input
                  type="radio"
                  name="reason"
                  value={r.id}
                  checked={reason === r.id}
                  onChange={() => setReason(r.id)}
                  className="accent-[hsl(var(--primary))]"
                />
                {r.label}
              </label>
            ))}
          </div>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Anything else moderators should know (optional)"
            rows={3}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-[12.5px] outline-none focus:border-primary/40"
          />
          <button
            onClick={submit}
            disabled={busy}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary text-[12.5px] font-semibold text-primary-foreground disabled:opacity-60"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Send report
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}