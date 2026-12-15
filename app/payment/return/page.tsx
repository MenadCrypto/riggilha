import Link from "next/link";
import { redirect } from "next/navigation";
import SiteHeader from "@/components/site-header";
import { readDB } from "@/lib/db";
import { fulfilOrder } from "@/lib/orders";
import { isCaptured, retrieveTapCharge } from "@/lib/payments";

export default async function PaymentReturn({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; tap_id?: string }>;
}) {
  const { order: orderId, tap_id: chargeId } = await searchParams;
  const db = await readDB();
  const order = orderId ? db.orders.find((o) => o.id === orderId) : undefined;

  if (order && order.status === "paid") redirect(`/receipt/${order.id}`);

  if (order && chargeId) {
    const charge = await retrieveTapCharge(chargeId);
    if (isCaptured(charge) && charge?.orderRef === order.id) {
      await fulfilOrder(order.id);
      redirect(`/receipt/${order.id}`);
    }
  }

  const product = order ? db.products.find((p) => p.id === order.productId) : undefined;

  return (
    <div>
      <SiteHeader />
      <div className="mx-auto max-w-xl px-5 py-16">
        <div className="card p-8 text-center">
          <span className="grid mx-auto h-16 w-16 place-items-center rounded-full bg-rose-500/20 text-3xl">!</span>
          <h1 className="mt-4 text-2xl font-black text-white">لم يكتمل الدفع</h1>
          <p className="muted mt-2">
            {order
              ? `لم نستلم تأكيد الدفع للطلب ${order.number}. لم يُخصم أي مبلغ، أو سيُعاد تلقائيًا حسب بنكك.`
              : "لم نجد الطلب المرتبط بعملية الدفع."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {product && (
              <Link href={`/checkout/${product.id}`} className="btn-primary px-6 py-3">
                إعادة المحاولة
              </Link>
            )}
            {order && (
              <Link href={`/receipt/${order.id}`} className="btn-ghost px-6 py-3">
                عرض حالة الطلب
              </Link>
            )}
            <Link href="/explore" className="btn-ghost px-6 py-3">
              اكتشف منتجات أخرى
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
