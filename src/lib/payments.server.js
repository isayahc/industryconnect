// Purchase records are written only here, with the service-role client: the browser never
// creates one, and a purchase is marked paid only from the payment provider's own answer.

async function bumpSpace(admin, purchase) {
  const space = await admin.entities.Space.get(purchase.space_id).catch(() => null);
  if (!space) return;
  await admin.entities.Space.update(space.id, {
    downloads: (space.downloads || 0) + 1,
    sales_count: (space.sales_count || 0) + 1,
  });
}

export async function reconcilePurchase(admin, purchase) {
  if (purchase.status === "paid") return "already-paid";

  const result = await admin.payments.listPurchases({ checkout_id: purchase.checkout_id });
  const item = result?.items?.[0];
  if (!item || item.status !== "paid") return item?.status || "pending";

  await admin.entities.Purchase.update(purchase.id, {
    status: "paid",
    granted: true,
    payment_id: item.payment_id || purchase.payment_id || "",
    buyer_email: item.buyer_email || purchase.buyer_email || "",
  });
  await bumpSpace(admin, purchase);
  return "paid";
}

export async function reconcilePending(admin, limit = 25) {
  const page = await admin.entities.Purchase.filter({ status: "pending" }, { sort: "created_date", limit });
  const results = [];
  for (const purchase of page.items ?? []) {
    try {
      results.push({ id: purchase.id, result: await reconcilePurchase(admin, purchase) });
    } catch (error) {
      results.push({ id: purchase.id, error: String(error?.message || error) });
    }
  }
  return results;
}

export async function reconcileRefund(admin, paymentId) {
  if (!paymentId) return [];
  const page = await admin.entities.Purchase.filter({ payment_id: paymentId }, { limit: 5 });
  const results = [];
  for (const purchase of page.items ?? []) {
    const result = await admin.payments.listPurchases({ checkout_id: purchase.checkout_id });
    const item = result?.items?.[0];
    if (item && String(item.status).startsWith("refund")) {
      await admin.entities.Purchase.update(purchase.id, { status: "refunded", granted: false });
      results.push({ id: purchase.id, result: "refunded" });
    }
  }
  return results;
}