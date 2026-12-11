import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import { confirmCheckout } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/thank-you")({
  ssr: false,
  validateSearch: (search) => ({
    receipt: typeof search.receipt === "string" && /^[0-9a-f-]{36}$/i.test(search.receipt) ? search.receipt : undefined,
  }),
  head: () => ({ meta: [{ title: "Payment status — Imaginable Spaces" }, { name: "referrer", content: "no-referrer" }] }),
  component: ThankYou,
});

function ThankYou() {
  const search = Route.useSearch();
  const [state, setState] = useState({ status: "checking", spaceId: null });
  const [check, setCheck] = useState(0);

  useEffect(() => {
    if (!search.receipt) {
      setState({ status: "unknown" });
      return;
    }
    let cancelled = false;
    let timer, tries = 0;
    const run = async () => {
      try {
        const result = await confirmCheckout({ data: { receipt: search.receipt } });
        if (cancelled) return;
        if (result.status === "pending" && ++tries < 4) {
          timer = setTimeout(run, 5000);
        } else {
          setState(result);
        }
      } catch {
        if (!cancelled) setState({ status: "unavailable" });
      }
    };
    run();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search.receipt, check]);

  const paid = state.status === "paid";
  const checking = state.status === "checking";
  const pending = state.status === "pending";
  const retryable = search.receipt && (pending || state.status === "unavailable");

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-5 py-24 text-center">
      <div
        className="grid h-14 w-14 place-items-center rounded-full border"
        style={{
          borderColor: paid ? "hsl(var(--primary) / 0.4)" : "hsl(var(--border))",
          background: paid ? "hsl(var(--primary) / 0.1)" : "transparent",
        }}
      >
        {checking ? (
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        ) : pending ? (
          <Clock className="h-6 w-6 text-muted-foreground" />
        ) : paid ? (
          <CheckCircle2 className="h-6 w-6 text-primary" />
        ) : (
          <XCircle className="h-6 w-6 text-muted-foreground" />
        )}
      </div>

      <h1 className="mt-6 font-heading text-2xl font-semibold sm:text-3xl">
        {paid ? "Your assets are ready" : checking ? "Confirming your payment" : pending ? "Payment is still processing" : state.status === "refunded" ? "Payment refunded" : state.status === "failed" || state.status === "canceled" ? "Payment not completed" : "We couldn't confirm this order yet"}
      </h1>

      <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
        {paid
          ? "Your asset files are ready. Open your library with the account you used, or sign in with your checkout email for a guest purchase."
          : checking || pending
            ? "Your assets will appear in your library once your payment is confirmed."
            : state.status === "refunded" || state.status === "failed" || state.status === "canceled"
              ? "This order does not currently unlock any assets."
              : "If you completed a payment, check your library before trying to buy again."}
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
        {retryable && (
          <button type="button" className="h-11 rounded-full border border-border px-5 text-[12.5px] font-medium hover:border-primary/40" onClick={() => { setState({ status: "checking" }); setCheck((n) => n + 1); }}>
            Check payment again
          </button>
        )}
      </div>
    </div>
  );
}