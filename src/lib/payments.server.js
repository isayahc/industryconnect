// Purchase records are written only here, with the service-role client: the browser never
// creates one, and a purchase is marked paid only from the payment provider's own answer.



export async function reconcilePurchase(admin, purchase) {
  if (purchase.status !== 'pending') return purchase.status;

  const result = await admin.payments.listPurchases({ checkout_id: purchase.checkout_id });
  const item = result?.items?.[0];
  if (!item || item.status !== "paid") return item?.status || "pending";

  await admin.entities.Purchase.updateMany({id:purchase.id,status:'pending'}, {$set:{
    status: "paid",
    granted: true,
    payment_id: item.payment_id || purchase.payment_id || "",
    buyer_email: item.buyer_email || purchase.buyer_email || "",
  }});
  return "paid";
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