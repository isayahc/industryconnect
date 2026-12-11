import { useState } from "react";
import { useServerFn } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { startCheckout } from "@/lib/server-fns";

export default function BuyButton({ space, owned, disabledReason }) {
  const start = useServerFn(startCheckout);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleBuy() {
    if (owned || busy) return;
    setError("");
    // The provider's checkout refuses to load in a frame, and the editor preview runs the app in
    // one: open the tab before any await so the popup blocker allows it.
    const framed = window.self !== window.top;
    const tab = framed ? window.open("", "_blank") : null;
    if (framed && !tab) {
      setError("Allow popups for this site to continue to checkout.");
      return;
    }

    setBusy(true);
    try {
      const result = await start({ data: { spaceId: space.id } });
      if (!result.ok) throw new Error(result.error);
      window.localStorage.setItem("pending_checkout", result.checkoutId || "");
      if (tab) {
        tab.opener = null;
        tab.location.replace(result.redirectUrl);
      } else {
        window.location.assign(result.redirectUrl);
      }
    } catch (err) {
      tab?.close();
      setError(err?.message || "Could not start checkout.");
      setBusy(false);
    }
  }

  if (owned) {
    return (
      <div className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-center text-[12px] text-primary">
        You own this space
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={handleBuy}
        disabled={busy || Boolean(disabledReason)}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {busy ? "Opening checkout…" : `Buy for $${space.price}`}
      </button>
      {disabledReason && <p className="mt-2 text-[11px] text-muted-foreground">{disabledReason}</p>}
      {error && <p className="mt-2 text-[11px] text-destructive">{error}</p>}
      <p className="mt-2 text-center text-[10px] text-muted-foreground/70">
        Secure checkout · card details are entered on the payment page
      </p>
    </div>
  );
}