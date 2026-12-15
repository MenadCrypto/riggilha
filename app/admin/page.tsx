import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { Badge, BarChart, Stat } from "@/components/ui";
import { date, methodLabel, money, monthName, num, statusLabel } from "@/lib/format";
import type { Currency } from "@/lib/types";

export default async function AdminOverview() {
  await requireAdmin();
  const db = await readDB();
  const stores = db.sellers.filter((s) => s.role !== "admin");
  const paid = db.orders.filter((o) => o.status === "paid");
  const pending = db.orders.filter((o) => o.status === "pending");

  // Totals per currency: the stores sell in different currencies.
  const gmv = new Map<Currency, number>();
  const commission = new Map<Currency, number>();
  for (const o of paid) {
    gmv.set(o.currency, (gmv.get(o.currency) ?? 0) + o.amount + o.vat);
    const seller = db.sellers.find((s) => s.id === o.sellerId);
    const rate = (seller?.commission ?? db.settings.commission) / 100;
    commission.set(o.currency, (commission.get(o.currency) ?? 0) + Math.round(o.amount * rate));
  }

  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const value = paid
      .filter((o) => {
        const od = new Date(o.createdAt);
        return od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear();
      })
      .reduce((s, o) => s + o.amount, 0);
    return { label: monthName(d.toISOString()), value };
  });

  const sellerRows = stores
    .map((s) => {
      const products = db.products.filter((p) => p.sellerId === s.id);
      const orders = paid.filter((o) => o.sellerId === s.id);
      return {
        seller: s,
        products: products.length,
        orders: orders.length,
        revenue: orders.reduce((sum, o) => sum + o.amount, 0),
      };
    })
    .sort((a, b) => b.revenue - a.revenue);

  const buyers = new Set(db.orders.map((o) => o.buyerEmail)).size;
  const recent = db.orders.slice(0, 8);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">مركز إدارة Riggilha</h1>
          <p className="muted mt-1">كل المتاجر والطلبات والمنتجات في مكان واحد.</p>
        </div>
        <Badge tone="gold">حساب المالك</Badge>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5">
          <p className="text-xs font-bold text-slate-400">إجمالي المبيعات</p>
          {gmv.size === 0 ? (
            <p className="mt-2 text-2xl font-black text-white">٠</p>
          ) : (
            <div className="mt-2 space-y-0.5">
              {[...gmv.entries()].map(([cur, v]) => (
                <p key={cur} className="text-lg font-black text-white">{money(v, cur)}</p>
              ))}
            </div>
          )}
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold text-slate-400">عمولة المنصة</p>
          {commission.size === 0 ? (
            <p className="mt-2 text-2xl font-black text-mint">٠</p>
          ) : (
            <div className="mt-2 space-y-0.5">
              {[...commission.entries()].map(([cur, v]) => (
                <p key={cur} className="text-lg font-black text-mint">{money(v, cur)}</p>
              ))}
            </div>
          )}
          <p className="mt-1 text-[11px] text-slate-500">من الطلبات المدفوعة</p>
        </div>
        <Stat label="المتاجر" value={num(stores.length)} hint={`${num(stores.filter((s) => s.status === "active").length)} نشط`} />
        <Stat
          label="الطلبات"
          value={num(db.orders.length)}
          hint={`${num(pending.length)} بانتظار الدفع · ${num(buyers)} مشترٍ`}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="card p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-black text-white">حركة المبيعات آخر ٦ أشهر</h2>
            <Badge tone="slate">{num(db.products.length)} منتج</Badge>
          </div>
          <BarChart data={months} />
          <p className="mt-3 text-[11px] text-slate-500">المبالغ بعملات المتاجر المختلفة، لذلك الرسم للمقارنة النسبية فقط.</p>
        </div>

        <div className="card p-6">
          <h2 className="font-black text-white">أقوى المتاجر</h2>
          <div className="mt-4 space-y-3">
            {sellerRows.slice(0, 5).map((row) => (
              <div key={row.seller.id} className="flex items-center gap-3">
                <span
                  className="grid h-9 w-9 place-items-center rounded-xl text-xs font-black text-ink"
                  style={{ background: row.seller.color }}
                >
                  {row.seller.name.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-white">{row.seller.name}</p>
                  <p className="text-[11px] text-slate-400">{num(row.orders)} عملية بيع · {num(row.products)} منتج</p>
                </div>
                <span className="text-xs font-bold text-mint">{money(row.revenue, row.seller.currency)}</span>
              </div>
            ))}
            {sellerRows.length === 0 && <p className="muted">لا متاجر بعد.</p>}
          </div>
          <Link href="/admin/sellers" className="mt-5 block text-xs font-bold text-mint hover:underline">
            إدارة كل المتاجر ←
          </Link>
        </div>
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between p-5">
          <h2 className="font-black text-white">آخر الطلبات على المنصة</h2>
          <Link href="/admin/orders" className="text-xs font-bold text-mint hover:underline">
            كل الطلبات ←
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-y border-line bg-white/[0.02] text-[11px] text-slate-400">
              <tr>
                <th className="p-3 text-right font-bold">الطلب</th>
                <th className="p-3 text-right font-bold">المتجر</th>
                <th className="p-3 text-right font-bold">المشتري</th>
                <th className="p-3 text-right font-bold">الطريقة</th>
                <th className="p-3 text-right font-bold">المبلغ</th>
                <th className="p-3 text-right font-bold">الحالة</th>
                <th className="p-3 text-right font-bold">التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((o) => {
                const seller = db.sellers.find((s) => s.id === o.sellerId);
                return (
                  <tr key={o.id} className="border-b border-line/60 last:border-0">
                    <td className="p-3 font-mono text-xs text-slate-300">{o.number}</td>
                    <td className="p-3 text-xs text-slate-300">{seller?.name ?? "—"}</td>
                    <td className="p-3 text-slate-200">{o.buyerName}</td>
                    <td className="p-3 text-xs text-slate-400">{methodLabel[o.method]}</td>
                    <td className="p-3 font-bold text-white">{money(o.amount + o.vat, o.currency)}</td>
                    <td className="p-3">
                      <Badge tone={o.status === "paid" ? "mint" : o.status === "pending" ? "gold" : "rose"}>
                        {statusLabel[o.status]}
                      </Badge>
                    </td>
                    <td className="p-3 text-xs text-slate-400">{date(o.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
