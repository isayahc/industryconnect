import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { reconcilePending, reconcilePurchase, reconcileRefund } from "@/lib/payments.server";

// Called by the payment workflow, and by the thank-you page through a server function.
// Workflows run as an app admin, so only an admin caller is accepted.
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
          const refunded = body.event_type === 'payment_refunded' ? await reconcileRefund(admin, paymentId) : [];
          let single = null;
          if (checkoutId) {
            const page = await admin.entities.Purchase.filter({ checkout_id: checkoutId }, { limit: 1 });
            const purchase = (page.items ?? [])[0];
            if (purchase) single = await reconcilePurchase(admin, purchase);
          }
          const swept = await reconcilePending(admin);
          return Response.json({ ok: true, single, refunded, swept });
        } catch (error) {
          return Response.json({ ok: false, error: String(error?.message || error) }, { status: 502 });
        }
      },
    },
  },
});