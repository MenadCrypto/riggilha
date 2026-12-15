import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { deleteAffiliateAction, toggleAffiliateAction } from "@/lib/actions";
import { Badge } from "@/components/ui";
import { date, money, num } from "@/lib/format";

export default async function AdminAffiliates() {
  await requireAdmin();
  const db = await readDB();
  const platform = db.affiliates.filter((a) => a.sellerId === null);
  const store = db.affiliates.filter((a) => a.sellerId !== null);
  const totalSales = db.affiliates.reduce((s, a) => s + a.sales, 0);
  const totalEarnings = db.affiliates.reduce((s, a) => s + a.earnings, 0);

  const rows = [...platform, ...store];

  return (
    <div>
      <h1 className="text-2xl font-black text-white">المسوّقون بالعمولة</h1>
      <p className="muted mt-1">
        برنامج المنصة {db.settings.affiliateCommission}٪ لكل بيع، وبرامج المتاجر بنسب يحددها البائع.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5">
          <p className="text-xs font-bold text-slate-400">مسوّقو المنصة</p>
          <p className="mt-2 text-2xl font-black text-white">{num(platform.length)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold text-slate-400">مسوّقو المتاجر</p>
          <p className="mt-2 text-2xl font-black text-white">{num(store.length)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold text-slate-400">مبيعات من مسوّقين</p>
          <p className="mt-2 text-2xl font-black text-white">{num(totalSales)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold text-slate-400">عمولات مستحقة (مجمّعة)</p>
          <p className="mt-2 text-2xl font-black text-gold">{num(totalEarnings)}</p>
          <p className="mt-1 text-[11px] text-slate-500">مجموع بعملات مختلفة، للمقارنة فقط</p>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="card mt-6 p-10 text-center">
          <p className="text-4xl">🤝</p>
          <h3 className="mt-3 text-lg font-black text-white">لا مسوّقين بعد</h3>
          <p className="muted mt-1 text-sm">شارك صفحة التسويق بالعمولة مع جمهورك.</p>
          <Link href="/affiliate" className="btn-primary mt-4 inline-block px-6 py-2.5">
            صفحة الانضمام
          </Link>
        </div>
      ) : (
        <div className="card mt-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-white/[0.02] text-[11px] text-slate-400">
              <tr>
                <th className="p-3 text-right font-bold">المسوّق</th>
                <th className="p-3 text-right font-bold">البرنامج</th>
                <th className="p-3 text-right font-bold">الكود</th>
                <th className="p-3 text-right font-bold">النسبة</th>
                <th className="p-3 text-right font-bold">مبيعات</th>
                <th className="p-3 text-right font-bold">مستحق</th>
                <th className="p-3 text-right font-bold">الحالة</th>
                <th className="p-3 text-right font-bold">انضم</th>
                <th className="p-3 text-right font-bold">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => {
                const seller = a.sellerId ? db.sellers.find((s) => s.id === a.sellerId) : null;
                return (
                  <tr key={a.id} className="border-b border-line/60 last:border-0">
                    <td className="p-3">
                      <p className="font-bold text-slate-200">{a.name}</p>
                      <p className="text-[10px] text-slate-500" dir="ltr">{a.email}</p>
                    </td>
                    <td className="p-3 text-xs text-slate-300">
                      {seller ? seller.name : <span className="text-mint">منصة Riggilha</span>}
                    </td>
                    <td className="p-3">
                      <code className="rounded-lg bg-ink/60 px-2 py-1 font-mono text-[11px] text-mint">{a.code}</code>
                    </td>
                    <td className="p-3 text-xs font-bold text-white">
                      {a.percent ?? db.settings.affiliateCommission}٪
                    </td>
                    <td className="p-3 text-xs text-slate-300">{num(a.sales)}</td>
                    <td className="p-3 text-xs font-bold text-gold">
                      {money(a.earnings, seller?.currency ?? db.settings.defaultCurrency)}
                    </td>
                    <td className="p-3">
                      <Badge tone={a.status === "active" ? "mint" : "rose"}>
                        {a.status === "active" ? "نشط" : "موقوف"}
                      </Badge>
                    </td>
                    <td className="p-3 text-xs text-slate-400">{date(a.createdAt)}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <form action={toggleAffiliateAction}>
                          <input type="hidden" name="id" value={a.id} />
                          <button className="rounded-lg border border-line px-2 py-1 text-[11px] text-slate-300 hover:border-mint/50 hover:text-mint">
                            {a.status === "active" ? "إيقاف" : "تفعيل"}
                          </button>
                        </form>
                        <form action={deleteAffiliateAction}>
                          <input type="hidden" name="id" value={a.id} />
                          <button className="rounded-lg border border-line px-2 py-1 text-[11px] text-rose-300 hover:border-rose-500/50">
                            حذف
                          </button>
                        </form>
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
