import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { reconcilePending, reconcilePurchase, reconcileRefund } from "@/lib/payments.server";

// Called by the payment workflow, which runs as an app admin.
export const Route = createFileRoute("/api/payments/reconcile")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        if (context.user?.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }
        const admin = context.getBase44().asServiceRole;
        const body = await request.json().catch(() => ({}));
        const checkoutId = typeof body.checkout_id === "string" ? body.checkout_id : "";
        const paymentId = typeof body.payment_id === "string" ? body.payment_id : "";

        try {
          if (body.event_type === "payment_refunded") {
            const refunded = await reconcileRefund(admin, paymentId);
            return Response.json({ ok: true, refunded: refunded.length, needsRetry: false });
          }
          if (body.event_type !== "payment_succeeded") {
            return Response.json({ error: "Unsupported payment event" }, { status: 400 });
          }
          if (checkoutId) {
            const page = await admin.entities.Purchase.filter({ checkout_id: checkoutId }, { limit: 1 });
            const purchase = page.items?.[0];
            const status = purchase ? await reconcilePurchase(admin, purchase) : "pending";
            return Response.json({ ok: true, confirmed: Number(status === "paid"), needsRetry: status === "pending" });
          }
          const swept = await reconcilePending(admin);
          return Response.json({
            ok: true,
            confirmed: swept.filter(({ result }) => result === "paid").length,
            failedChecks: swept.filter(({ error }) => Boolean(error)).length,
            needsRetry: swept.length === 0 || swept.some(({ result, error }) => result === "pending" || Boolean(error)),
          });
        } catch (error) {
          return Response.json({ ok: false, error: String(error?.message || error) }, { status: 502 });
        }
      },
    },
  },
});