// Both the buyer's return and the payment workflow use the same guarded update.
export async function reconcilePurchase(admin, purchase) {
  if (purchase.status !== "pending") return purchase.status;

  const result = await admin.payments.listPurchases({ checkout_id: purchase.checkout_id, limit: 1 });
  const item = result?.items?.find((entry) => entry.checkout_id === purchase.checkout_id);
  if (!item || item.status === "unknown") return "pending";
  if (item.status !== "paid") return item.status;
  if (item.amount_total != null && item.amount_total !== purchase.amount) {
    throw new Error("Confirmed amount does not match the order total.");
  }

  const buyerEmail = purchase.buyer_user_id ? purchase.buyer_email : item.buyer_email?.trim();
  if (!purchase.buyer_user_id && !buyerEmail) return "pending";

  const saved = await admin.entities.Purchase.updateMany(
    { id: purchase.id, status: "pending" },
    { $set: {
      status: "paid",
      granted: true,
      payment_id: item.payment_id || purchase.payment_id || "",
      buyer_email: buyerEmail || "",
    } },
  );
  if (!saved.success) throw new Error("Could not save the confirmed purchase.");
  if (saved.updated === 1) return "paid";
  return (await admin.entities.Purchase.get(purchase.id)).status;
}

export async function reconcilePending(admin, limit = 25) {
  const results = []; let cursor;
  do { const page = await admin.entities.Purchase.filter({ status: 'pending' }, { sort:'created_date', limit, cursor });
  cursor=page.has_more?page.next_cursor:null;
  for (const purchase of page.items ?? []) {
    try {
      results.push({ id: purchase.id, result: await reconcilePurchase(admin, purchase) });
    } catch (error) {
      results.push({ id: purchase.id, error: String(error?.message || error) });
    }
  }
  } while(cursor);
  return results;
}

export async function reconcileRefund(admin, paymentId) {
  const results = []; let cursor;
  do { const page = await admin.entities.Purchase.filter(paymentId?{payment_id:paymentId,status:'paid'}:{status:'paid'},{sort:'created_date',limit:50,cursor});
  cursor=page.has_more?page.next_cursor:null;
  for (const purchase of page.items ?? []) {
    const result = await admin.payments.listPurchases({ checkout_id: purchase.checkout_id });
    const item = result?.items?.[0];
    if (item && String(item.status).startsWith("refund")) {
      await admin.entities.Purchase.update(purchase.id, { status: "refunded", granted: false });
      results.push({ id: purchase.id, result: 'refunded' });
    }
  }
  } while(cursor);
  return results;
}