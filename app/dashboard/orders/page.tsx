import Link from "next/link";
import { requireSeller } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { markOrderPaidAction, refundOrderAction } from "@/lib/actions";
import { Badge, Empty } from "@/components/ui";
import { date, methodLabel, money, statusLabel } from "@/lib/format";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const seller = await requireSeller();
  const { status } = await searchParams;
  const db = await readDB();
  const all = db.orders.filter((o) => o.sellerId === seller.id);
  const orders = status ? all.filter((o) => o.status === status) : all;
  const counts = {
    paid: all.filter((o) => o.status === "paid").length,
    pending: all.filter((o) => o.status === "pending").length,
    refunded: all.filter((o) => o.status === "refunded").length,
  };

  return (
    <div>
      <h1 className="text-2xl font-black text-white">الطلبات</h1>
      <p className="muted mt-1">{all.length} طلب في متجرك.</p>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link href="/dashboard/orders" className={`chip ${!status ? "border-mint/50 text-mint" : ""}`}>الكل ({all.length})</Link>
        <Link href="/dashboard/orders?status=paid" className={`chip ${status === "paid" ? "border-mint/50 text-mint" : ""}`}>مدفوع ({counts.paid})</Link>
        <Link href="/dashboard/orders?status=pending" className={`chip ${status === "pending" ? "border-gold/50 text-gold" : ""}`}>بانتظار الدفع ({counts.pending})</Link>
        <Link href="/dashboard/orders?status=refunded" className={`chip ${status === "refunded" ? "border-rose-500/50 text-rose-300" : ""}`}>مسترجع ({counts.refunded})</Link>
      </div>

      {orders.length === 0 ? (
        <div className="mt-6"><Empty title="لا طلبات هنا" note="عندما يشتري أحد منتجاتك سيظهر الطلب في هذه الصفحة." /></div>
      ) : (
        <div className="card mt-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-white/[0.02] text-[11px] text-slate-400">
              <tr>
                <th className="p-3 text-right font-bold">الطلب</th>
                <th className="p-3 text-right font-bold">المنتج</th>
                <th className="p-3 text-right font-bold">المشتري</th>
                <th className="p-3 text-right font-bold">الطريقة</th>
                <th className="p-3 text-right font-bold">الإجمالي</th>
                <th className="p-3 text-right font-bold">الحالة</th>
                <th className="p-3 text-right font-bold">التاريخ</th>
                <th className="p-3 text-right font-bold">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const product = db.products.find((p) => p.id === o.productId);
                return (
                  <tr key={o.id} className="border-b border-line/60 last:border-0">
                    <td className="p-3 font-mono text-xs text-slate-300">{o.number}</td>
                    <td className="p-3 max-w-[180px] truncate text-slate-200">{product?.title ?? "—"}</td>
                    <td className="p-3">
                      <p className="text-slate-200">{o.buyerName}</p>
                      <p className="text-[10px] text-slate-500" dir="ltr">{o.buyerEmail}</p>
                      <p className="text-[10px] text-slate-500">{o.buyerCountry}</p>
                    </td>
                    <td className="p-3 text-xs text-slate-400">{methodLabel[o.method]}</td>
                    <td className="p-3 font-bold text-white">{money(o.amount + o.vat, o.currency)}</td>
                    <td className="p-3">
                      <Badge tone={o.status === "paid" ? "mint" : o.status === "pending" ? "gold" : "rose"}>{statusLabel[o.status]}</Badge>
                    </td>
                    <td className="p-3 text-xs text-slate-400">{date(o.createdAt)}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <Link href={`/invoice/${o.id}`} className="rounded-lg border border-line px-2 py-1 text-[11px] text-slate-300 hover:border-mint/50 hover:text-mint">
                          فاتورة
                        </Link>
                        {o.status === "pending" && (
                          <form action={markOrderPaidAction}>
                            <input type="hidden" name="id" value={o.id} />
                            <button className="rounded-lg border border-gold/40 px-2 py-1 text-[11px] text-gold hover:bg-gold/10">تأكيد</button>
                          </form>
                        )}
                        {o.status === "paid" && (
                          <form action={refundOrderAction}>
                            <input type="hidden" name="id" value={o.id} />
                            <button className="rounded-lg border border-line px-2 py-1 text-[11px] text-rose-300 hover:border-rose-500/50">استرجاع</button>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
