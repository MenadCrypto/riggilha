import Link from "next/link";
import CopyLink from "@/components/copy-link";
import { Badge } from "@/components/ui";
import { logoutAction } from "@/lib/actions";
import { requireAffiliate } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { money, num } from "@/lib/format";
import { publicBaseUrl } from "@/lib/payments";

export default async function PartnerDashboard() {
  const affiliate = await requireAffiliate();
  const db = await readDB();
  const seller = affiliate.sellerId ? db.sellers.find((s) => s.id === affiliate.sellerId) : null;
  const percent = affiliate.percent ?? db.settings.affiliateCommission;

  const products = db.products
    .filter((p) => p.status === "published")
    .filter((p) => (affiliate.sellerId ? p.sellerId === affiliate.sellerId : true));
  const base = await publicBaseUrl();
  const orders = db.orders.filter((o) => o.affiliateCode === affiliate.code);
  const paid = orders.filter((o) => o.status === "paid");

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line/60 bg-ink/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5">
          <div className="flex items-center gap-2">
            <Link href="/" className="text-lg font-black text-white">Riggilha</Link>
            <Badge tone="mint">لوحة المسوّق</Badge>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/explore" className="text-xs font-semibold text-slate-300 hover:text-mint">استكشف</Link>
            <form action={logoutAction}>
              <button className="text-xs text-rose-300 hover:underline">خروج</button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-white">أهلًا، {affiliate.name} 👋</h1>
            <p className="muted mt-1">
              {seller ? `برنامج عمولة متجر ${seller.name}` : "برنامج عمولة منصة Riggilha"} · {percent}٪ لكل بيع
            </p>
          </div>
          <Badge tone={affiliate.status === "active" ? "mint" : "rose"}>
            {affiliate.status === "active" ? "نشط" : "موقوف"}
          </Badge>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="card p-5">
            <p className="text-xs font-bold text-slate-400">كودك</p>
            <p className="mt-2 font-mono text-xl font-black text-mint">{affiliate.code}</p>
            <p className="mt-1 text-[11px] text-slate-500">أضفه إلى أي رابط منتدى أو منشور.</p>
          </div>
          <div className="card p-5">
            <p className="text-xs font-bold text-slate-400">عمليات البيع من رابطك</p>
            <p className="mt-2 text-2xl font-black text-white">{num(affiliate.sales)}</p>
            <p className="mt-1 text-[11px] text-slate-500">{num(paid.length)} مدفوعة في البيانات الحالية</p>
          </div>
          <div className="card p-5">
            <p className="text-xs font-bold text-slate-400">أرباحك</p>
            <p className="mt-2 text-2xl font-black text-mint">{money(affiliate.earnings, "DZD")}</p>
            <p className="mt-1 text-[11px] text-slate-500">تُدفع أسبوعيًا عبر بريدي موب أو تحويل بنكي.</p>
          </div>
        </div>

        <div className="card mt-6 overflow-hidden">
          <div className="p-5">
            <h2 className="font-black text-white">روابطك الخاصة</h2>
            <p className="muted mt-1 text-xs">انسخ رابط المنتج وانشره. يُحسب البيع لك عندما يشتري الزائر من الرابط.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-y border-line bg-white/[0.02] text-[11px] text-slate-400">
                <tr>
                  <th className="p-3 text-right font-bold">المنتج</th>
                  <th className="p-3 text-right font-bold">السعر</th>
                  <th className="p-3 text-right font-bold">عمولتك</th>
                  <th className="p-3 text-right font-bold">الرابط</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const url = `${base}/p/${p.slug}?ref=${affiliate.code}`;
                  return (
                    <tr key={p.id} className="border-b border-line/60 last:border-0">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{p.emoji}</span>
                          <Link href={`/p/${p.slug}`} className="max-w-[240px] truncate font-bold text-white hover:text-mint">
                            {p.title}
                          </Link>
                        </div>
                      </td>
                      <td className="p-3 text-xs text-slate-300">{money(p.price, p.currency)}</td>
                      <td className="p-3 text-xs font-bold text-mint">
                        {money(Math.round((p.price * percent) / 100), p.currency)}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <code className="max-w-[220px] truncate rounded-lg bg-ink/60 px-2 py-1 text-[10px] text-slate-400" dir="ltr">
                            {url}
                          </code>
                          <CopyLink url={url} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-xs text-slate-400">
                      لا منتجات متاحة الآن في برنامجك.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {orders.length > 0 && (
          <div className="card mt-5 overflow-hidden">
            <h2 className="p-5 font-black text-white">آخر مبيعاتك</h2>
            <table className="w-full text-sm">
              <thead className="border-y border-line bg-white/[0.02] text-[11px] text-slate-400">
                <tr>
                  <th className="p-3 text-right font-bold">الطلب</th>
                  <th className="p-3 text-right font-bold">المنتج</th>
                  <th className="p-3 text-right font-bold">عمولتك</th>
                  <th className="p-3 text-right font-bold">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 10).map((o) => (
                  <tr key={o.id} className="border-b border-line/60 last:border-0">
                    <td className="p-3 font-mono text-xs text-slate-300">{o.number}</td>
                    <td className="p-3 max-w-[220px] truncate text-slate-200">
                      {db.products.find((p) => p.id === o.productId)?.title ?? "—"}
                    </td>
                    <td className="p-3 font-bold text-mint">{money(o.affiliateEarning, o.currency)}</td>
                    <td className="p-3 text-xs text-slate-400">{o.status === "paid" ? "مدفوع" : o.status === "refunded" ? "مسترجع" : "بانتظار الدفع"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
