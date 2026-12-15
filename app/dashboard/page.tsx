import Link from "next/link";
import { requireSeller } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { BarChart, Badge, Stat } from "@/components/ui";
import { date, methodLabel, money, monthName, num, statusLabel } from "@/lib/format";

export default async function Overview() {
  const seller = await requireSeller();
  const db = await readDB();
  const products = db.products.filter((p) => p.sellerId === seller.id);
  const orders = db.orders.filter((o) => o.sellerId === seller.id);
  const paid = orders.filter((o) => o.status === "paid");
  const revenue = paid.reduce((s, o) => s + o.amount, 0);
  const pending = orders.filter((o) => o.status === "pending");
  const avg = paid.length ? Math.round(revenue / paid.length) : 0;

  // revenue for last 6 months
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

  const topProducts = [...products].sort((a, b) => b.income - a.income).slice(0, 4);
  const recent = orders.slice(0, 6);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">أهلًا، {seller.name} 👋</h1>
          <p className="muted mt-1">هذا ملخص أداء متجرك على Riggilha.</p>
        </div>
        <Link href="/dashboard/products/new" className="btn-primary">+ منتج جديد</Link>
      </div>

      {!(seller.emailVerified && seller.phoneVerified && seller.verification.status === "approved") && (
        <Link
          href="/dashboard/verify"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-gold hover:bg-gold/15"
        >
          <span>🪪 أكمل التحقق: البريد، الهاتف، الوثيقة وصورة الوجه.</span>
          <span className="font-bold">ابدأ الآن ←</span>
        </Link>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="إجمالي المبيعات"
          value={money(revenue, seller.currency)}
          hint={seller.billingPlan === "subscription" ? "بلا عمولة — متجر مشترك" : `قبل خصم عمولة المنصة ${seller.commission}٪`}
        />
        <Stat label="الطلبات المدفوعة" value={num(paid.length)} hint={`${num(pending.length)} بانتظار الدفع`} />
        <Stat label="متوسط قيمة الطلب" value={money(avg, seller.currency)} />
        <Stat label="المنتجات المنشورة" value={num(products.filter((p) => p.status === "published").length)} hint={`${num(products.length)} إجمالي`} />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="card p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-black text-white">الإيرادات آخر ٦ أشهر</h2>
            <Badge tone="mint">{seller.currency}</Badge>
          </div>
          <BarChart data={months} />
        </div>

        <div className="card p-6">
          <h2 className="font-black text-white">أفضل المنتجات</h2>
          <div className="mt-4 space-y-3">
            {topProducts.length === 0 && <p className="muted">لا منتجات بعد.</p>}
            {topProducts.map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br text-lg ${p.gradient}`}>{p.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-white">{p.title}</p>
                  <p className="text-[11px] text-slate-400">{num(p.sales)} عملية بيع</p>
                </div>
                <span className="text-xs font-bold text-mint">{money(p.income, p.currency)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between p-5">
          <h2 className="font-black text-white">آخر الطلبات</h2>
          <Link href="/dashboard/orders" className="text-xs font-bold text-mint hover:underline">كل الطلبات ←</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-y border-line bg-white/[0.02] text-[11px] text-slate-400">
              <tr>
                <th className="p-3 text-right font-bold">الطلب</th>
                <th className="p-3 text-right font-bold">المشتري</th>
                <th className="p-3 text-right font-bold">الطريقة</th>
                <th className="p-3 text-right font-bold">المبلغ</th>
                <th className="p-3 text-right font-bold">الحالة</th>
                <th className="p-3 text-right font-bold">التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((o) => (
                <tr key={o.id} className="border-b border-line/60 last:border-0">
                  <td className="p-3 font-mono text-xs text-slate-300">{o.number}</td>
                  <td className="p-3">
                    <p className="text-slate-200">{o.buyerName}</p>
                    <p className="text-[10px] text-slate-500">{db.products.find((p) => p.id === o.productId)?.title}</p>
                  </td>
                  <td className="p-3 text-xs text-slate-400">{methodLabel[o.method]}</td>
                  <td className="p-3 font-bold text-white">{money(o.amount + o.vat, o.currency)}</td>
                  <td className="p-3">
                    <Badge tone={o.status === "paid" ? "mint" : o.status === "pending" ? "gold" : "rose"}>{statusLabel[o.status]}</Badge>
                  </td>
                  <td className="p-3 text-xs text-slate-400">{date(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
