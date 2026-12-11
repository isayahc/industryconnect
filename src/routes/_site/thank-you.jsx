import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import { confirmCheckout } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/thank-you")({
  ssr: false,
  validateSearch: (search) => ({
    checkout_id: typeof search.checkout_id === "string" ? search.checkout_id : undefined,
  }),
  head: () => ({ meta: [{ title: "Order confirmed — Imaginable Spaces" }] }),
  component: ThankYou,
});

function ThankYou() {
  const search = Route.useSearch();
  const [state, setState] = useState({ status: "checking", spaceId: null });
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    const checkoutId =
      search.checkout_id || (typeof window !== "undefined" ? window.localStorage.getItem("pending_checkout") : "");
    if (!checkoutId) {
      setState({ status: "unknown", spaceId: null });
      return;
    }
    let cancelled = false;
    let timer;

    const run = async () => {
      try {
        const result = await confirmCheckout({ data: { checkoutId } });
        if (cancelled) return;
        setState(result);
        if (result.status === "pending" && attempts < 5) {
          setAttempts((n) => n + 1);
          timer = setTimeout(run, 3000);
        }
      } catch (error) {
        if (!cancelled) setState({ status: "unknown", spaceId: null, error: error?.message });
      }
    };
    run();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search.checkout_id, attempts]);

  const paid = state.status === "paid";
  const pending = state.status === "checking" || state.status === "pending";

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-5 py-24 text-center">
      <div
        className="grid h-14 w-14 place-items-center rounded-full border"
        style={{
          borderColor: paid ? "hsl(var(--primary) / 0.4)" : "hsl(var(--border))",
          background: paid ? "hsl(var(--primary) / 0.1)" : "transparent",
        }}
      >
        {pending ? (
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        ) : paid ? (
          <CheckCircle2 className="h-6 w-6 text-primary" />
        ) : (
          <XCircle className="h-6 w-6 text-muted-foreground" />
        )}
      </div>

      <h1 className="mt-6 font-heading text-2xl font-semibold sm:text-3xl">
        {paid ? "The scene is yours" : pending ? "Confirming your payment" : "We couldn't confirm this order yet"}
      </h1>

      <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
        {paid
          ? "It's in your library now, with the scene package ready to download."
          : pending
            ? "The payment provider is still settling the charge. This page updates on its own — keep it open."
            : "If you completed a payment, it will appear in your library as soon as the provider confirms it."}
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {paid && state.spaceId && (
          <Link
            to="/spaces/$spaceId"
            params={{ spaceId: state.spaceId }}
            className="h-11 rounded-full bg-primary px-5 text-[12.5px] font-semibold leading-[44px] text-primary-foreground"
          >
            Open the scene
          </Link>
        )}
        <Link
          to="/library"
          className="h-11 rounded-full border border-border px-5 text-[12.5px] font-medium leading-[44px] text-foreground hover:border-primary/40"
        >
          Go to library
        </Link>
        {pending && (
          <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground/60">
            <Clock className="h-3 w-3" /> check {attempts + 1}
          </span>
        )}
      </div>
    </div>
  );
}