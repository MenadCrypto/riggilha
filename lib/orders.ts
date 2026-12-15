import { readDB, updateDB } from "./db";
import { sendOrderEmail } from "./email";
import { publicBaseUrl } from "./payments";

/**
 * Move a pending order to paid, count it in the seller stats, and email the buyer.
 * Safe to call twice: only a pending order is fulfilled.
 */
export async function fulfilOrder(orderId: string): Promise<boolean> {
  const db = await readDB();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order || order.status !== "pending") return false;
  const product = db.products.find((p) => p.id === order.productId) ?? null;
  const seller = db.sellers.find((s) => s.id === order.sellerId) ?? null;

  let changed = false;
  await updateDB((d) => {
    const o = d.orders.find((x) => x.id === orderId);
    if (!o || o.status !== "pending") return;
    o.status = "paid";
    const p = d.products.find((x) => x.id === o.productId);
    if (p) {
      p.sales += 1;
      p.income += o.amount;
    }
    if (o.discountCode) {
      const disc = d.discounts.find((x) => x.sellerId === o.sellerId && x.code === o.discountCode);
      if (disc) disc.uses += 1;
    }
    if (o.affiliateCode) {
      const aff = d.affiliates.find((a) => a.code === o.affiliateCode);
      if (aff) {
        aff.sales += 1;
        aff.earnings += o.affiliateEarning;
      }
    }
    changed = true;
  });
  if (!changed) return false;

  if (product && seller) {
    const baseUrl = await publicBaseUrl();
    await sendOrderEmail({
      order: { ...order, status: "paid" },
      product,
      seller,
      baseUrl,
    });
  }
  return true;
}
