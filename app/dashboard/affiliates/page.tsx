import CopyLink from "@/components/copy-link";
import { requireSeller } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { addAffiliateAction, deleteAffiliateAction, saveAffiliateProgramAction, toggleAffiliateAction } from "@/lib/actions";
import { Badge, Empty } from "@/components/ui";
import { money, num } from "@/lib/format";
import { publicBaseUrl } from "@/lib/payments";

export default async function SellerAffiliates({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const seller = await requireSeller();
  const { saved, error } = await searchParams;
  const db = await readDB();
  const base = await publicBaseUrl();
  const affiliates = db.affiliates.filter((a) => a.sellerId === seller.id);
  const products = db.products.filter((p) => p.sellerId === seller.id && p.status === "published");
  const sample = products[0];
  const totalSales = affiliates.reduce((s, a) => s + a.sales, 0);
  const totalEarnings = affiliates.reduce((s, a) => s + a.earnings, 0);

  return (
    <div>
      <h1 className="text-2xl font-black text-white">التسويق بالعمولة</h1>
      <p className="muted mt-1">اجعل الآخرين يبيعون منتجاتك مقابل نسبة من كل عملية بيع.</p>

      {saved && (
        <div className="mt-4 rounded-2xl border border-mint/40 bg-mint/10 p-3 text-sm text-mint">
          تم حفظ التغييرات ✓
        </div>
      )}
      {error && (
        <div className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-200">
          {error === "exists"
            ? "هذا البريد مستخدم بالفعل في حساب آخر."
            : "أكمل كل الحقول، وكلمة المرور ٦ أحرف على الأقل."}
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-xs font-bold text-slate-400">المسوّقون</p>
          <p className="mt-2 text-2xl font-black text-white">{num(affiliates.length)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold text-slate-400">مبيعات من مسوّقين</p>
          <p className="mt-2 text-2xl font-black text-white">{num(totalSales)}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold text-slate-400">عمولات مستحقة</p>
          <p className="mt-2 text-2xl font-black text-gold">{money(totalEarnings, seller.currency)}</p>
        </div>
      </div>

      <form action={saveAffiliateProgramAction} className="card mt-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-black text-white">برنامج العمولة</h2>
            <p className="muted mt-1 text-xs">شغّله ليستطيع المسوّقون أخذ روابط منتجاتك.</p>
          </div>
          <Badge tone={seller.affiliateEnabled ? "mint" : "slate"}>
            {seller.affiliateEnabled ? "مُشغّل" : "متوقف"}
          </Badge>
        </div>

        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-ink/40 p-4">
          <input type="checkbox" name="enabled" defaultChecked={seller.affiliateEnabled} className="mt-1 accent-mint" />
          <span>
            <span className="block text-sm font-bold text-white">تشغيل البرنامج</span>
            <span className="block text-[11px] text-slate-400">عند الإيقاف لا تُحسب أي عمولة جديدة.</span>
          </span>
        </label>

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div>
            <label className="label">نسبة العمولة (٪)</label>
            <input
              name="percent"
              type="number"
              min={1}
              max={50}
              defaultValue={seller.affiliatePercent}
              className="field w-28"
            />
          </div>
          <button className="btn-primary px-5 py-2.5 text-sm">حفظ البرنامج</button>
          {sample && (
            <p className="text-[11px] text-slate-500">
              مثال: بيع منتج بـ {money(sample.price, sample.currency)} يمنح المسوّق{" "}
              {money(Math.round((sample.price * seller.affiliatePercent) / 100), sample.currency)}.
            </p>
          )}
        </div>
      </form>

      <div className="card mt-5 p-6">
        <h2 className="font-black text-white">إضافة مسوّق</h2>
        <p className="muted mt-1 text-xs">
          أنشئ حسابًا لمسوّقك، وسجّل دخوله من صفحة الدخول نفسها. اختار له كلمة مرور مبدئية وأخبره بها.
        </p>
        <form action={addAffiliateAction} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="label">الاسم</label>
            <input name="name" className="field" placeholder="ياسمين بوزيد" required />
          </div>
          <div>
            <label className="label">البريد</label>
            <input name="email" type="email" className="field text-left" dir="ltr" placeholder="you@example.com" required />
          </div>
          <div>
            <label className="label">كلمة المرور</label>
            <input name="password" type="password" minLength={6} className="field" placeholder="••••••" required />
          </div>
          <div>
            <label className="label">نسبته (٪)</label>
            <input name="percent" type="number" min={1} max={50} defaultValue={seller.affiliatePercent} className="field" />
          </div>
          <div className="flex items-end">
            <button className="btn-primary w-full py-2.5 text-sm">إضافة المسوّق</button>
          </div>
        </form>
      </div>

      {affiliates.length === 0 ? (
        <div className="mt-5">
          <Empty
            title="لا مسوّقين بعد"
            note="أضف أول مسوّق، أو شغّل البرنامج ودع المسوّقين يطلبون الانضمام."
          />
        </div>
      ) : (
        <div className="card mt-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-white/[0.02] text-[11px] text-slate-400">
              <tr>
                <th className="p-3 text-right font-bold">المسوّق</th>
                <th className="p-3 text-right font-bold">الكود</th>
                <th className="p-3 text-right font-bold">النسبة</th>
                <th className="p-3 text-right font-bold">مبيعات</th>
                <th className="p-3 text-right font-bold">مستحق</th>
                <th className="p-3 text-right font-bold">الحالة</th>
                <th className="p-3 text-right font-bold">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {affiliates.map((a) => {
                const link = sample ? `${base}/p/${sample.slug}?ref=${a.code}` : `${base}/store/${seller.handle}`;
                return (
                  <tr key={a.id} className="border-b border-line/60 last:border-0">
                    <td className="p-3">
                      <p className="font-bold text-slate-200">{a.name}</p>
                      <p className="text-[10px] text-slate-500" dir="ltr">{a.email}</p>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <code className="rounded-lg bg-ink/60 px-2 py-1 font-mono text-[11px] text-mint">{a.code}</code>
                        <CopyLink url={link} />
                      </div>
                    </td>
                    <td className="p-3 text-xs font-bold text-white">{a.percent ?? seller.affiliatePercent}٪</td>
                    <td className="p-3 text-xs text-slate-300">{num(a.sales)}</td>
                    <td className="p-3 text-xs font-bold text-gold">{money(a.earnings, seller.currency)}</td>
                    <td className="p-3">
                      <Badge tone={a.status === "active" ? "mint" : "rose"}>
                        {a.status === "active" ? "نشط" : "موقوف"}
                      </Badge>
                    </td>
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

      <p className="mt-4 rounded-2xl border border-line bg-white/[0.03] p-4 text-[11px] leading-6 text-slate-400">
        كيف يُحسب البيع؟ عندما يفتح الزائر رابطًا فيه <span dir="ltr">?ref=CODE</span> ويُكمل الشراء، تُخصم عمولة
        المسوّق من مبيعاتك وتظهر في تقاريرك. الإيقاف يمنع العمولات الجديدة فقط.
      </p>
    </div>
  );
}
